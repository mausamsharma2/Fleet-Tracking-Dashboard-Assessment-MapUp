/**
 * Calculate distance between two coordinates using Haversine formula
 */
export const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

/**
 * Process trips data and flatten all events with trip info
 */
export const processTripsData = (trips) => {
  if (!trips || !Array.isArray(trips)) {
    console.warn('Invalid trips data:', trips);
    return [];
  }

  const allEvents = [];
  
  try {
    trips.forEach((trip) => {
      if (!trip || !trip.tripId || !trip.events || !Array.isArray(trip.events)) {
        console.warn('Invalid trip data:', trip);
        return;
      }

      trip.events.forEach((event) => {
        if (!event || !event.timestamp || !event.location) {
          console.warn('Invalid event data:', event);
          return;
        }

        allEvents.push({
          ...event,
          tripId: trip.tripId,
          tripName: trip.tripName || trip.tripId,
        });
      });
    });
    
    // Sort all events by timestamp
    allEvents.sort((a, b) => {
      try {
        return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
      } catch (error) {
        console.warn('Error sorting events:', error);
        return 0;
      }
    });
  } catch (error) {
    console.error('Error processing trips data:', error);
    return [];
  }
  
  return allEvents;
};

/**
 * Calculate total distance for a trip
 */
export const calculateTripDistance = (events) => {
  let totalDistance = 0;
  for (let i = 1; i < events.length; i++) {
    const prev = events[i - 1].location;
    const curr = events[i].location;
    totalDistance += calculateDistance(
      prev.lat,
      prev.lng,
      curr.lat,
      curr.lng
    );
  }
  return totalDistance;
};

/**
 * Calculate distance covered up to a specific event index
 */
export const calculateDistanceCovered = (events, currentIndex) => {
  if (currentIndex === 0) return 0;
  let distance = 0;
  for (let i = 1; i <= currentIndex; i++) {
    const prev = events[i - 1].location;
    const curr = events[i].location;
    distance += calculateDistance(
      prev.lat,
      prev.lng,
      curr.lat,
      curr.lng
    );
  }
  return distance;
};

/**
 * Get trip progress percentage
 */
export const getTripProgress = (events, currentIndex) => {
  if (events.length === 0) return 0;
  return ((currentIndex + 1) / events.length) * 100;
};

/**
 * Get route coordinates for a trip
 */
export const getTripRoute = (events) => {
  return events.map((event) => [event.location.lng, event.location.lat]);
};

