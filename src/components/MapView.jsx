import React, { useEffect, useRef, memo, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import useStore from '../store/useStore';
import { getTripRoute } from '../utils/dataProcessor';

const MapView = memo(({ focusedTripId }) => {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const markersRef = useRef({});
  const routesRef = useRef({});
  const trips = useStore((state) => state.trips);
  const vehiclePositions = useStore((state) => state.vehiclePositions);

  // Mapbox Access Token - Get your free token at: https://account.mapbox.com/access-tokens/
  // For demo purposes, using a placeholder. Users should add their own token in .env file
  const mapboxToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN || 'pk.eyJ1IjoibWFwdXAiLCJhIjoiY2x6eXh4cG5rMDF0eDJrcGJ4d2N0c3J0bCJ9.demo';

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    try {
      mapboxgl.accessToken = mapboxToken;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: [-98.5795, 39.8283], // Default center (US Center)
      zoom: 4,
    });

      map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

      // Handle map errors
      map.current.on('error', (e) => {
        console.warn('Mapbox error:', e.error);
        if (mapContainer.current) {
          mapContainer.current.innerHTML = `
            <div class="flex items-center justify-center h-full bg-gray-100 rounded-lg">
              <div class="text-center p-4">
                <p class="text-red-600 font-semibold mb-2">Map Loading Error</p>
                <p class="text-sm text-gray-600">Please add a valid Mapbox token in .env file</p>
                <p class="text-xs text-gray-500 mt-2">Get your free token at: <a href="https://account.mapbox.com/" target="_blank" class="text-blue-500 underline">mapbox.com</a></p>
              </div>
            </div>
          `;
        }
      });
    } catch (error) {
      console.error('Failed to initialize map:', error);
      if (mapContainer.current) {
        mapContainer.current.innerHTML = `
          <div class="flex items-center justify-center h-full bg-gray-100 rounded-lg">
            <div class="text-center p-4">
              <p class="text-red-600 font-semibold mb-2">Map Initialization Failed</p>
              <p class="text-sm text-gray-600">Please check your Mapbox token configuration</p>
            </div>
          </div>
        `;
      }
    }
  }, [mapboxToken]);

  // Update markers when vehicle positions change - throttle updates
  useEffect(() => {
    if (!map.current) return;

    let timeoutId;
    const updateMarkers = () => {
      try {
        Object.keys(vehiclePositions).forEach((tripId) => {
          const position = vehiclePositions[tripId];
          if (!position || !position.location) return;

          const { location, status, speed } = position;

          // Remove existing marker
          if (markersRef.current[tripId]) {
            markersRef.current[tripId].remove();
            delete markersRef.current[tripId];
          }

          // Determine marker color based on status
          let markerColor = '#3B82F6'; // Default blue
          if (status === 'completed') markerColor = '#10B981'; // Green
          if (status === 'cancelled') markerColor = '#EF4444'; // Red
          if (status === 'stopped') markerColor = '#F59E0B'; // Yellow

          // Create custom marker element
          const el = document.createElement('div');
          el.className = 'custom-marker';
          el.style.width = '20px';
          el.style.height = '20px';
          el.style.borderRadius = '50%';
          el.style.backgroundColor = markerColor;
          el.style.border = '3px solid white';
          el.style.boxShadow = '0 2px 4px rgba(0,0,0,0.3)';
          el.style.cursor = 'pointer';

          const tripName = trips.find((t) => t.tripId === tripId)?.tripName || tripId;

          // Create marker
          const marker = new mapboxgl.Marker(el)
            .setLngLat([location.lng, location.lat])
            .setPopup(
              new mapboxgl.Popup({ offset: 25 }).setHTML(
                `<div class="p-2">
                  <strong>${tripName}</strong><br/>
                  Status: ${status}<br/>
                  Speed: ${speed || 0} km/h
                </div>`
              )
            )
            .addTo(map.current);

          markersRef.current[tripId] = marker;
        });
      } catch (error) {
        console.error('Error updating markers:', error);
      }
    };

    // Throttle marker updates to avoid too many re-renders
    timeoutId = setTimeout(updateMarkers, 100);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [vehiclePositions, trips]);

  // Draw routes for each trip - throttle updates
  useEffect(() => {
    if (!map.current) return;

    let timeoutId;
    const updateRoutes = () => {
      try {
        trips.forEach((trip) => {
          const sourceId = `route-${trip.tripId}`;
          const layerId = `route-layer-${trip.tripId}`;

          // Get current position
          const currentPos = vehiclePositions[trip.tripId];
          if (!currentPos || !trip.events || trip.events.length === 0) {
            // Remove route if no position
            if (map.current.getLayer(layerId)) {
              map.current.removeLayer(layerId);
            }
            if (map.current.getSource(sourceId)) {
              map.current.removeSource(sourceId);
            }
            return;
          }

          // Get events up to current position
          const currentEventIndex = trip.events.findIndex(
            (e) => e.timestamp === currentPos.timestamp
          );
          
          if (currentEventIndex < 0) return;

          const routeEvents = trip.events.slice(0, currentEventIndex + 1);
          const route = getTripRoute(routeEvents);

          if (route.length < 2) return;

          // Remove existing route if any
          if (map.current.getLayer(layerId)) {
            map.current.removeLayer(layerId);
          }
          if (map.current.getSource(sourceId)) {
            map.current.removeSource(sourceId);
          }

          // Add route source
          map.current.addSource(sourceId, {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: {
                type: 'LineString',
                coordinates: route,
              },
            },
          });

          // Add route layer
          map.current.addLayer({
            id: layerId,
            type: 'line',
            source: sourceId,
            layout: {
              'line-join': 'round',
              'line-cap': 'round',
            },
            paint: {
              'line-color': '#3B82F6',
              'line-width': 3,
              'line-opacity': 0.6,
            },
          });

          routesRef.current[trip.tripId] = { sourceId, layerId };
        });
      } catch (error) {
        console.error('Error updating routes:', error);
      }
    };

    // Throttle route updates
    timeoutId = setTimeout(updateRoutes, 200);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [trips, vehiclePositions]);

  // Focus on specific trip
  useEffect(() => {
    if (!map.current || !focusedTripId) return;

    const position = vehiclePositions[focusedTripId];
    if (position) {
      map.current.flyTo({
        center: [position.location.lng, position.location.lat],
        zoom: 13,
        duration: 1000,
      });
    }
  }, [focusedTripId, vehiclePositions]);

  return (
    <div className="relative w-full h-full rounded-lg overflow-hidden shadow-lg border border-gray-200">
      <div ref={mapContainer} className="w-full h-full" />
      <div className="absolute top-4 left-4 bg-white rounded-lg shadow-md p-2 text-xs">
        <div className="flex items-center space-x-2 mb-1">
          <div className="w-3 h-3 rounded-full bg-blue-500"></div>
          <span>Active</span>
        </div>
        <div className="flex items-center space-x-2 mb-1">
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <span>Completed</span>
        </div>
        <div className="flex items-center space-x-2 mb-1">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <span>Cancelled</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <span>Stopped</span>
        </div>
      </div>
    </div>
  );
});

MapView.displayName = 'MapView';

export default MapView;

