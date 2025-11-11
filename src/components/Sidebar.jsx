import React, { useMemo, memo } from 'react';
import useStore from '../store/useStore';
import { calculateDistanceCovered, getTripProgress } from '../utils/dataProcessor';
import { formatDistance, formatSpeed } from '../utils/formatters';

const Sidebar = memo(({ onFocusTrip }) => {
  const trips = useStore((state) => state.trips);
  const vehiclePositions = useStore((state) => state.vehiclePositions);

  const tripList = useMemo(() => {
    return trips.map((trip) => {
      const currentPos = vehiclePositions[trip.tripId];
      if (!currentPos) {
        return {
          ...trip,
          progress: 0,
          distance: 0,
          currentSpeed: 0,
          currentStatus: 'stopped',
        };
      }

      const currentEventIndex = trip.events.findIndex(
        (e) => e.timestamp === currentPos.timestamp
      );
      const progress = getTripProgress(trip.events, currentEventIndex);
      const distance = calculateDistanceCovered(trip.events, currentEventIndex);

      return {
        ...trip,
        progress,
        distance,
        currentSpeed: currentPos.speed,
        currentStatus: currentPos.status,
      };
    });
  }, [trips, vehiclePositions]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'moving':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'stopped':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'cancelled':
        return 'Cancelled';
      case 'moving':
        return 'Active';
      case 'stopped':
        return 'Stopped';
      default:
        return 'Unknown';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 h-full flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Trips</h2>
        <p className="text-sm text-gray-500 mt-1">{trips.length} active trips</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {tripList.map((trip) => (
          <div
            key={trip.tripId}
            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{trip.tripName}</h3>
                <p className="text-xs text-gray-500 mt-1">ID: {trip.tripId}</p>
              </div>
              <span
                className={`px-2 py-1 text-xs font-medium rounded border ${getStatusColor(
                  trip.currentStatus
                )}`}
              >
                {getStatusLabel(trip.currentStatus)}
              </span>
            </div>

            <div className="mt-3 space-y-2">
              <div>
                <div className="flex justify-between text-xs text-gray-600 mb-1">
                  <span>Progress</span>
                  <span className="font-medium">{trip.progress.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${trip.progress}%` }}
                  ></div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-gray-500">Distance:</span>
                  <span className="ml-1 font-medium text-gray-900">
                    {formatDistance(trip.distance)}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">Speed:</span>
                  <span className="ml-1 font-medium text-gray-900">
                    {formatSpeed(trip.currentSpeed)}
                  </span>
                </div>
              </div>

              <button
                onClick={() => onFocusTrip(trip.tripId)}
                className="w-full mt-2 px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-xs font-medium rounded-md transition-colors"
              >
                Focus on Map
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});

Sidebar.displayName = 'Sidebar';

export default Sidebar;

