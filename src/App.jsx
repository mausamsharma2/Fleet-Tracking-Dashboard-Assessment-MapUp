import React, { useEffect, useState } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import MapView from './components/MapView'; // ✅ uncommented
import MetricsPanel from './components/MetricsPanel'; // ✅ uncommented
import PlaybackControls from './components/PlaybackControls';
import ErrorBoundary from './components/ErrorBoundary';
import useStore from './store/useStore';
import useSimulation from './hooks/useSimulation';
import { processTripsData } from './utils/dataProcessor';
import tripsData from './data/trips.json';

function App() {
  const { setTrips, setAllEvents, setVehiclePosition } = useStore();
  const [focusedTripId, setFocusedTripId] = useState(null);

  // Initialize simulation
  useSimulation();

  // Load trips data on mount
  useEffect(() => {
    setTrips(tripsData);
    const allEvents = processTripsData(tripsData);
    setAllEvents(allEvents);
    
    // Initialize first event for each trip to show initial positions on map
    tripsData.forEach((trip) => {
      if (trip.events && trip.events.length > 0) {
        const firstEvent = trip.events[0];
        setVehiclePosition(trip.tripId, {
          location: firstEvent.location,
          speed: firstEvent.speed,
          status: firstEvent.status,
          timestamp: firstEvent.timestamp,
        });
      }
    });
  }, [setTrips, setAllEvents, setVehiclePosition]);

  const handleFocusTrip = (tripId) => {
    setFocusedTripId(tripId);
    setTimeout(() => setFocusedTripId(null), 1500);
  };

  return (
    <ErrorBoundary>
      <div className="h-screen flex flex-col bg-gray-50">
        <Header />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Playback Controls */}
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
            <PlaybackControls />
          </div>

          {/* Main Content */}
          <div className="flex-1 flex overflow-hidden">
            {/* Sidebar */}
            <div className="w-80 border-r border-gray-200 bg-gray-50 p-4 overflow-hidden">
              <Sidebar onFocusTrip={handleFocusTrip} />
            </div>

            {/* Map and Metrics */}
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="flex-1 p-4 bg-gray-50">
                <MapView focusedTripId={focusedTripId} /> {/* ✅ Map enabled */}
              </div>

              <div className="h-80 border-t border-gray-200 bg-gray-50 p-4 overflow-y-auto">
                <MetricsPanel /> {/* ✅ Metrics enabled */}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}

export default App;
