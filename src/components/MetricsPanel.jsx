import React, { useMemo, memo } from 'react';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import useStore from '../store/useStore';
import { formatSpeed, formatDistance } from '../utils/formatters';

const MetricsPanel = memo(() => {
  const fleetMetrics = useStore((state) => state.fleetMetrics);
  const speedHistory = useStore((state) => state.speedHistory);

  const statusData = useMemo(() => {
    return [
      { name: 'Active', value: fleetMetrics.activeTrips, color: '#3B82F6' },
      { name: 'Completed', value: fleetMetrics.completedTrips, color: '#10B981' },
      { name: 'Cancelled', value: fleetMetrics.cancelledTrips, color: '#EF4444' },
    ].filter((item) => item.value > 0);
  }, [fleetMetrics]);

  const metricCards = [
    {
      label: 'Total Trips',
      value: fleetMetrics.totalTrips,
      icon: '🚗',
      color: 'bg-blue-500',
    },
    {
      label: 'Active Trips',
      value: fleetMetrics.activeTrips,
      icon: '🟢',
      color: 'bg-green-500',
    },
    {
      label: 'Completed',
      value: fleetMetrics.completedTrips,
      icon: '✅',
      color: 'bg-emerald-500',
    },
    {
      label: 'Cancelled',
      value: fleetMetrics.cancelledTrips,
      icon: '❌',
      color: 'bg-red-500',
    },
    {
      label: 'Avg Speed',
      value: formatSpeed(fleetMetrics.averageSpeed),
      icon: '⚡',
      color: 'bg-yellow-500',
    },
    {
      label: 'Total Distance',
      value: formatDistance(fleetMetrics.totalDistance),
      icon: '📏',
      color: 'bg-purple-500',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {metricCards.map((card, index) => (
          <div
            key={index}
            className="bg-white rounded-lg shadow-md border border-gray-200 p-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 mb-1">{card.label}</p>
                <p className="text-lg font-semibold text-gray-900">{card.value}</p>
              </div>
              <div className={`${card.color} w-10 h-10 rounded-full flex items-center justify-center text-xl`}>
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Pie Chart - Status Distribution */}
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">
            Trip Status Distribution
          </h3>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name}: ${(percent * 100).toFixed(0)}%`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-200 flex items-center justify-center text-gray-400">
              No data available
            </div>
          )}
        </div>

        {/* Line Chart - Average Speed Over Time */}
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">
            Average Fleet Speed Over Time
          </h3>
          {speedHistory.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={speedHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="time"
                  stroke="#6b7280"
                  style={{ fontSize: '10px' }}
                />
                <YAxis
                  stroke="#6b7280"
                  style={{ fontSize: '10px' }}
                  label={{ value: 'Speed (km/h)', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '4px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="speed"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  name="Speed (km/h)"
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-200 flex items-center justify-center text-gray-400">
              Speed data will appear as simulation progresses
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

MetricsPanel.displayName = 'MetricsPanel';

export default MetricsPanel;

