import { useEffect, useRef, useCallback } from 'react';
import useStore from '../store/useStore';
import { 
  calculateDistanceCovered, 
  getTripProgress,
  calculateTripDistance 
} from '../utils/dataProcessor';

const useSimulation = () => {
  const {
    isPlaying,
    playbackSpeed,
    currentTimeIndex,
    allEvents,
    trips,
    setCurrentTimeIndex,
    setVehiclePosition,
    setFleetMetrics,
    setSpeedHistory,
    setIsPlaying,
    vehiclePositions,
  } = useStore();

  const intervalRef = useRef(null);
  const speedHistoryRef = useRef([]);
  const allEventsRef = useRef(allEvents);
  const tripsRef = useRef(trips);
  const vehiclePositionsRef = useRef(vehiclePositions);
  
  // Keep refs in sync
  useEffect(() => {
    allEventsRef.current = allEvents;
  }, [allEvents]);

  useEffect(() => {
    tripsRef.current = trips;
  }, [trips]);

  useEffect(() => {
    vehiclePositionsRef.current = vehiclePositions;
  }, [vehiclePositions]);

  // ✅ 1️⃣ Calculate fleet metrics (using refs to avoid recreating)
  const calculateFleetMetrics = useRef(() => {
    const currentTrips = tripsRef.current;
    const currentPositions = vehiclePositionsRef.current;
    
    if (!currentTrips.length) return;

    const metrics = {
      totalTrips: currentTrips.length,
      activeTrips: 0,
      completedTrips: 0,
      cancelledTrips: 0,
      averageSpeed: 0,
      totalDistance: 0,
    };

    let totalSpeed = 0;
    let speedCount = 0;

    currentTrips.forEach((trip) => {
      const currentPos = currentPositions[trip.tripId];
      if (!currentPos) return;

      const { status, speed } = currentPos;

      if (status === 'completed') metrics.completedTrips++;
      else if (status === 'cancelled') metrics.cancelledTrips++;
      else metrics.activeTrips++;

      if (speed > 0) {
        totalSpeed += speed;
        speedCount++;
      }

      const tripEvents = trip.events;
      const currentEventIndex = tripEvents.findIndex(
        (e) => e.timestamp === currentPos.timestamp
      );
      
      if (currentEventIndex >= 0) {
        const distance = calculateDistanceCovered(tripEvents, currentEventIndex);
        metrics.totalDistance += distance;
      }
    });

    if (speedCount > 0) {
      metrics.averageSpeed = totalSpeed / speedCount;
    }

    setFleetMetrics(metrics);
  }).current;

  // ✅ 2️⃣ Update speed history (using refs to avoid recreating)
  const updateSpeedHistory = useRef(() => {
    const currentPositions = vehiclePositionsRef.current;

    let totalSpeed = 0;
    let speedCount = 0;

    Object.values(currentPositions).forEach((pos) => {
      if (pos.speed > 0) {
        totalSpeed += pos.speed;
        speedCount++;
      }
    });

    if (speedCount > 0) {
      const avgSpeed = totalSpeed / speedCount;
      const timeLabel = new Date().toLocaleTimeString();
      
      speedHistoryRef.current.push({
        time: timeLabel,
        speed: Math.round(avgSpeed),
      });

      // Keep only last 20 entries
      if (speedHistoryRef.current.length > 20) {
        speedHistoryRef.current.shift();
      }

      setSpeedHistory([...speedHistoryRef.current]);
    }
  }).current;

  // ✅ 3️⃣ Main simulation loop
  useEffect(() => {
    // Check if we should stop the simulation
    if (!isPlaying) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    // Check if we have events to process
    if (!allEvents || allEvents.length === 0) {
      console.warn('Cannot start simulation: No events available');
      setIsPlaying(false);
      return;
    }

    // Calculate interval based on playback speed
    // Base interval: 500ms (0.5 second) for 1x speed - faster updates
    // Minimum interval: 50ms to prevent too frequent updates
    const baseInterval = 500;
    const interval = Math.max(50, baseInterval / playbackSpeed);

    intervalRef.current = setInterval(() => {
      setCurrentTimeIndex((prevIndex) => {
        // Use ref to get latest allEvents value
        const currentEvents = allEventsRef.current;
        
        // Safety check: ensure allEvents is valid and has data
        if (!currentEvents || currentEvents.length === 0) {
          console.warn('No events available for simulation');
          setIsPlaying(false);
          return prevIndex >= 0 ? prevIndex : 0;
        }

        // Handle negative index (shouldn't happen, but safety check)
        const safeIndex = Math.max(0, prevIndex);

        // Check if we've reached the end
        if (safeIndex >= currentEvents.length - 1) {
          setIsPlaying(false);
          return safeIndex;
        }

        const nextIndex = safeIndex + 1;
        
        // Safety check: ensure nextEvent exists
        if (nextIndex >= currentEvents.length) {
          setIsPlaying(false);
          return safeIndex;
        }

        const nextEvent = currentEvents[nextIndex];

        // Safety check: ensure nextEvent has required properties
        if (!nextEvent || !nextEvent.tripId || !nextEvent.location) {
          console.warn('Invalid event data:', nextEvent);
          return nextIndex; // Skip this event but continue
        }

        try {
          // Update vehicle position
          setVehiclePosition(nextEvent.tripId, {
            location: nextEvent.location,
            speed: nextEvent.speed || 0,
            status: nextEvent.status || 'stopped',
            timestamp: nextEvent.timestamp,
          });

          // Update metrics periodically (every 10 events) - reduce frequency to improve performance
          if (nextIndex % 10 === 0) {
            // Use setTimeout with small delay to batch updates and avoid blocking
            setTimeout(() => {
              try {
                calculateFleetMetrics();
                updateSpeedHistory();
              } catch (error) {
                console.error('Error updating metrics:', error);
              }
            }, 50);
          }
        } catch (error) {
          console.error('Error processing event:', error, nextEvent);
          // Continue with next event even if this one fails
        }

        return nextIndex;
      });
    }, interval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [
    isPlaying,
    playbackSpeed,
    allEvents.length, // Only depend on length, not the array itself
    // Don't include callbacks in dependencies - they're stable refs now
  ]);

  // ✅ 4️⃣ Initialize first event when simulation starts or resets
  useEffect(() => {
    if (isPlaying && allEvents.length > 0) {
      // If we're at the start (index 0 or -1), initialize first event
      if (currentTimeIndex <= 0) {
        const firstEvent = allEvents[0];
        if (firstEvent && firstEvent.tripId && firstEvent.location) {
          setVehiclePosition(firstEvent.tripId, {
            location: firstEvent.location,
            speed: firstEvent.speed || 0,
            status: firstEvent.status || 'stopped',
            timestamp: firstEvent.timestamp,
          });
        }
      }
    }
  }, [isPlaying, allEvents, currentTimeIndex, setVehiclePosition]);
};

export default useSimulation;
