import { create } from 'zustand';

const useStore = create((set) => ({
  // Simulation state
  isPlaying: false,
  playbackSpeed: 1,
  currentTimeIndex: 0,
  
  // Trip data
  trips: [],
  allEvents: [],
  
  // Current vehicle positions
  vehiclePositions: {},
  
  // Fleet metrics
  fleetMetrics: {
    totalTrips: 0,
    activeTrips: 0,
    completedTrips: 0,
    cancelledTrips: 0,
    averageSpeed: 0,
    totalDistance: 0,
  },
  
  // Speed history for charts
  speedHistory: [],
  
  // Actions
  setTrips: (trips) => set({ trips }),
  setAllEvents: (events) => set({ allEvents: events }),
  
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),
  setCurrentTimeIndex: (index) => 
    set((state) => ({
      currentTimeIndex: typeof index === 'function' ? index(state.currentTimeIndex) : index,
    })),
  
  setVehiclePosition: (tripId, position) =>
    set((state) => ({
      vehiclePositions: {
        ...state.vehiclePositions,
        [tripId]: position,
      },
    })),
  
  setFleetMetrics: (metrics) => set({ fleetMetrics: metrics }),
  setSpeedHistory: (history) => set({ speedHistory: history }),
  
  reset: () =>
    set((state) => ({
      isPlaying: false,
      currentTimeIndex: 0,
      vehiclePositions: {},
      fleetMetrics: {
        totalTrips: state.trips.length || 0,
        activeTrips: 0,
        completedTrips: 0,
        cancelledTrips: 0,
        averageSpeed: 0,
        totalDistance: 0,
      },
      speedHistory: [],
      // Keep trips and allEvents - don't reset data
      trips: state.trips,
      allEvents: state.allEvents,
    })),
}));

export default useStore;

