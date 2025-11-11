import React from 'react';
import useStore from '../store/useStore';

const PlaybackControls = () => {
  const {
    isPlaying,
    playbackSpeed,
    setIsPlaying,
    setPlaybackSpeed,
    setCurrentTimeIndex,
    currentTimeIndex,
    allEvents,
    reset,
  } = useStore();

  const handlePlay = () => {
    // Validate that we have events to simulate
    if (!allEvents || allEvents.length === 0) {
      console.error('Cannot start simulation: No events loaded');
      alert('Please wait for data to load before starting the simulation.');
      return;
    }
    
    // Ensure currentTimeIndex is valid
    if (currentTimeIndex < 0) {
      setCurrentTimeIndex(0);
    }
    
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleRestart = () => {
    setIsPlaying(false);
    reset();
    // Reset current time index after reset
    setTimeout(() => {
      setCurrentTimeIndex(0);
      // Small delay to ensure state is reset
      setTimeout(() => {
        setIsPlaying(true);
      }, 50);
    }, 50);
  };

  const speedOptions = [1, 2, 5, 10];

  return (
    <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center space-x-2">
          <button
            onClick={isPlaying ? handlePause : handlePlay}
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              isPlaying
                ? 'bg-yellow-500 hover:bg-yellow-600 text-white'
                : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
          >
            {isPlaying ? (
              <span className="flex items-center">
                <svg
                  className="w-5 h-5 mr-1"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                Pause
              </span>
            ) : (
              <span className="flex items-center">
                <svg
                  className="w-5 h-5 mr-1"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                    clipRule="evenodd"
                  />
                </svg>
                Play
              </span>
            )}
          </button>

          <button
            onClick={handleRestart}
            className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-md font-medium transition-colors flex items-center"
          >
            <svg
              className="w-5 h-5 mr-1"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z"
                clipRule="evenodd"
              />
            </svg>
            Restart
          </button>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600 font-medium">Speed:</span>
          <div className="flex space-x-1">
            {speedOptions.map((speed) => (
              <button
                key={speed}
                onClick={() => setPlaybackSpeed(speed)}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                  playbackSpeed === speed
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {speed}×
              </button>
            ))}
          </div>
        </div>

        <div className="text-sm text-gray-600">
          <span className="font-medium">
            Event {Math.max(0, currentTimeIndex) + 1} / {allEvents.length || 0}
          </span>
          {(!allEvents || allEvents.length === 0) && (
            <span className="ml-2 text-red-500 text-xs">(No data loaded)</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlaybackControls;

