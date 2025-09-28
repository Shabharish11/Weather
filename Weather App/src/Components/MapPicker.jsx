import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { FaMapMarkerAlt, FaExpand, FaCompress } from 'react-icons/fa';

// Fix for default markers in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom marker icon for selected location
const customIcon = new L.Icon({
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Component to handle map clicks
function LocationMarker({ position, setPosition, onLocationSelect }) {
  const map = useMapEvents({
    click(e) {
      const newPosition = [e.latlng.lat, e.latlng.lng];
      setPosition(newPosition);
      onLocationSelect({
        lat: e.latlng.lat,
        lon: e.latlng.lng
      });
    },
  });

  return position === null ? null : (
    <Marker position={position} icon={customIcon}>
      <Popup>
        <div className="text-center">
          <div className="flex items-center justify-center mb-2">
            <FaMapMarkerAlt className="text-red-500 mr-2" />
            <span className="font-semibold">Selected Location</span>
          </div>
          <div className="text-sm text-gray-600">
            <div>Lat: {position[0].toFixed(4)}</div>
            <div>Lng: {position[1].toFixed(4)}</div>
          </div>
        </div>
      </Popup>
    </Marker>
  );
}

export default function MapPicker({ onLocationSelect, initialPosition = null, className = "" }) {
  const [position, setPosition] = useState(initialPosition);
  const [isExpanded, setIsExpanded] = useState(false);
  const [mapCenter, setMapCenter] = useState(initialPosition || [40.7128, -74.0060]); // Default to NYC

  // Update position when initialPosition changes
  useEffect(() => {
    if (initialPosition) {
      setPosition(initialPosition);
      setMapCenter(initialPosition);
    }
  }, [initialPosition]);

  const handleLocationSelect = (coords) => {
    onLocationSelect(coords);
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className={`bg-white rounded-2xl shadow-lg overflow-hidden ${className}`}>
      {/* Map Header */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <FaMapMarkerAlt className="mr-3 text-lg" />
            <div>
              <h3 className="font-semibold text-lg">Select Location</h3>
              <p className="text-blue-100 text-sm">Click on the map to choose a location</p>
            </div>
          </div>
          <button
            onClick={toggleExpanded}
            className="p-2 hover:bg-blue-700 rounded-lg transition-colors"
            title={isExpanded ? "Collapse Map" : "Expand Map"}
          >
            {isExpanded ? <FaCompress /> : <FaExpand />}
          </button>
        </div>
      </div>

      {/* Map Container */}
      <div className={`transition-all duration-300 ${isExpanded ? 'h-96' : 'h-64'}`}>
        <MapContainer
          center={mapCenter}
          zoom={10}
          style={{ height: '100%', width: '100%' }}
          className="z-10"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker
            position={position}
            setPosition={setPosition}
            onLocationSelect={handleLocationSelect}
          />
        </MapContainer>
      </div>

      {/* Map Footer */}
      <div className="bg-gray-50 p-4 border-t">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            {position ? (
              <span>
                📍 Selected: {position[0].toFixed(4)}, {position[1].toFixed(4)}
              </span>
            ) : (
              <span>👆 Click anywhere on the map to select location</span>
            )}
          </div>
          {position && (
            <div className="flex items-center text-sm text-green-600 font-medium">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
              Location Selected
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
