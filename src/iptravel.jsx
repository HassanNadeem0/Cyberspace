import React, { useState, useEffect } from 'react';
import L from 'leaflet';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import toast from 'react-hot-toast';

const haversineDistance = (lat1, lon1, lat2, lon2) => {
  const toRad = deg => deg * (Math.PI / 180);
  const R = 6371;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const Iptravel = ({ targetIp, trace }) => {
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (targetIp && trace) {
      fetchPositions(trace);
    }
  }, [targetIp, trace]);

  const fetchPositions = async (orderedIps) => {
    setLoading(true);
    setError(null);
    
    const routePoints = [];
    for (const hop of orderedIps) {
      const ip = hop.ip;
      if (ip === "*") continue;

      try {
        const response = await fetch(
          `https://geo.ipify.org/api/v2/country,city?apiKey=at_yCE146NnItyazZvj6QzxLE0bnZxAX&ipAddress=${ip}`
        );
        
        if (!response.ok) {
          console.log(`Geo lookup failed for ${ip}: API error`);
          continue;
        }
        
        const data = await response.json();
        
        if (data?.location?.lat && data?.location?.lng) {
          routePoints.push({
            lat: data.location.lat,
            lng: data.location.lng,
            ip,
            city: data.location.city || 'Unknown',
            country: data.location.country || 'Unknown',
            isp: data.isp || 'Unknown'
          });
        }
      } catch (error) {
        console.log(`Geo lookup failed for ${ip}:`, error);
      }
    }
    
    setPositions(routePoints);
    setLoading(false);
    
    if (routePoints.length === 0) {
      setError('No geolocation data available for the trace route');
      toast.error('Unable to display trace route - no location data available');
    }
  };

  const pathCoords = positions.map(pos => [pos.lat, pos.lng]);

  if (loading) {
    return (
      <div className="section-two">
        <div className="map-placeholder">
          <p>Loading trace route...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="section-two">
        <div className="map-placeholder">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="section-two">
      {positions.length > 0 ? (
        <MapContainer
          center={pathCoords[0] || [20, 0]}
          zoom={2}
          style={{ height: "500px", width: "100%" }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="© OpenStreetMap contributors"
          />
          {positions.map((pos, idx) => {
            let segmentDistance = 0;
            if (idx > 0) {
              const prev = positions[idx - 1];
              segmentDistance = haversineDistance(prev.lat, prev.lng, pos.lat, pos.lng).toFixed(2);
            }
            return (
              <Marker key={idx} position={[pos.lat, pos.lng]}>
                <Popup className="custom-popup">
                  <div className="popup-content">
                    <h4>Hop {idx + 1}</h4>
                    <p><strong>IP:</strong> {pos.ip}</p>
                    <p><strong>Location:</strong> {pos.city}, {pos.country}</p>
                    <p><strong>ISP:</strong> {pos.isp}</p>
                    <p><strong>Coordinates:</strong> {pos.lat.toFixed(4)}, {pos.lng.toFixed(4)}</p>
                    {idx > 0 && (
                      <p><strong>Distance from previous:</strong> {segmentDistance} km</p>
                    )}
                  </div>
                </Popup>
              </Marker>
            );
          })}
          {pathCoords.length > 1 && (
            <Polyline 
              positions={pathCoords} 
              color="#667eea" 
              weight={4} 
              opacity={0.8}
              dashArray="10, 10"
            />
          )}
        </MapContainer>
      ) : (
        <div className="map-placeholder">
          <p>No trace data available. Please perform an IP trace first.</p>
        </div>
      )}
    </div>
  );
};

export default Iptravel;