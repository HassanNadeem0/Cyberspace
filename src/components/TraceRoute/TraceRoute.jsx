import React, { useState } from 'react';
import { motion } from 'framer-motion';
import L from 'leaflet';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { FiActivity, FiSearch, FiMapPin, FiInfo } from 'react-icons/fi';
import toast from 'react-hot-toast';

// Fix Leaflet default icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const TraceRoute = ({ user }) => {
  const [targetIP, setTargetIP] = useState("");
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [traceData, setTraceData] = useState([]);

  const handleInputChange = (e) => {
    setTargetIP(e.target.value);
  };

  const handleTrace = async () => {
    if (!targetIP) {
      toast.error("Please enter an IP address");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data } = await axios.get(`http://13.59.45.194:5000/api/ip/${targetIP}`);
      const trace = data.trace;

      const enrichedPositions = [];

      for (const { ip, ttl } of trace) {
        try {
          const res = await axios.get(`https://api.2ip.io/${ip}?token=1etm6b9golu39dqw`);
          const geo = res.data;

          enrichedPositions.push({
            ip,
            ttl,
            city: geo.city || "Unknown",
            country: geo.country || "Unknown",
            lat: Number.isFinite(+geo.lat) ? +geo.lat : 0,
            lng: Number.isFinite(+geo.lon) ? +geo.lon : 0,
            isp: geo.asn?.name || "Unknown",
            label: geo.asn?.hosting ? "Hosting" : "Public",
          });

        } catch {
          enrichedPositions.push({
            ip,
            ttl,
            city: "Unknown",
            country: "Unknown",
            lat: 0,
            lng: 0,
            isp: "Unknown",
            label: "Private",
          });
        }
      }

      setTraceData(enrichedPositions);
      setPositions(enrichedPositions);
      toast.success("Trace route completed!");
    } catch (err) {
      console.error("Trace error:", err);
      setError("Failed to trace route");
      toast.error("Failed to trace route");
    } finally {
      setLoading(false);
    }
  };



  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleTrace();
    }
  };

  const pathCoords = traceData.map(pos => [pos.lat ?? 0, pos.lng ?? 0]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="trace-route-page"
    >
      {/* Header */}
      <div className="trace-header">
        <div className="header-content">
          <div className="header-text">
            <h1>Network Trace Route</h1>
            <p>Visualize network routes and analyze network infrastructure</p>
          </div>
          <div className="header-icon">
            <FiActivity size={48} />
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="search-section">
        <div className="search-container">
          <div className="search-input-wrapper">
            <FiSearch className="search-icon" />
            <input
              type="text"
              placeholder="Enter IP or Domain (e.g., 8.8.8.8 or google.com)"
              value={targetIP}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              disabled={loading}
              className="search-input"
            />
            <button
              className="search-button"
              onClick={handleTrace}
              disabled={loading || !targetIP}
            >
              {loading ? "Tracing..." : "Trace Route"}
            </button>
          </div>
          {error && <p className="error-message">{error}</p>}
        </div>
      </div>

      {/* Info */}
      <div className="info-section">
        <div className="info-card">
          <FiInfo size={20} />
          <p>This is a demonstration with mock data. In a real application, this would use actual traceroute functionality.</p>
        </div>
      </div>

      {/* Map */}
      <div className="map-section">
        <div className="map-container">
          {traceData.length > 0 ? (
            <MapContainer
              center={pathCoords[0] || [20, 0]}
              zoom={2}
              style={{ height: "500px", width: "100%" , zIndex: 1}}
              className="map"
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution="© OpenStreetMap contributors"
              />
              {traceData.map((pos, idx) => (
                <Marker key={idx} position={[pos.lat ?? 0, pos.lng ?? 0]}>
                  <Popup className="custom-popup">
                    <div className="popup-content">
                      <h4>Hop {idx + 1}</h4>
                      <p><strong>IP:</strong> {pos.ip}</p>
                      <p><strong>Location:</strong> {pos.city}, {pos.country}</p>
                      <p><strong>Coordinates:</strong>
                        {(pos.lat != null && pos.lng != null)
                          ? `${pos.lat.toFixed(4)}, ${pos.lng.toFixed(4)}`
                          : "Unknown"}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              ))}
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
              <FiMapPin size={48} />
              <p>{loading ? "Tracing route..." : "Enter an IP address to trace the route"}</p>
            </div>
          )}
        </div>
      </div>

      {/* Trace Table */}
      {traceData.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="trace-results"
          style={{ marginTop: "2rem" }}
        >
          <h2>Detailed Trace Info</h2>
          <div className="results-table">
            <table>
              <thead>
                <tr>
                  <th>Hop</th>
                  <th>IP Address</th>
                  <th>City</th>
                  <th>Country</th>
                  <th>Coordinates</th>
                  <th>ISP</th>
                  <th>Type</th>
                </tr>
              </thead>
              <tbody>
                {traceData.map((hop, index) => (
                  <tr key={index}>
                    <td>{hop.ttl}</td>
                    <td>{hop.ip}</td>
                    <td>{hop.city}</td>
                    <td>{hop.country}</td>
                    <td>{hop.lat}, {hop.lng}</td>
                    <td>{hop.isp}</td>
                    <td>
                      <span className={`hop-type ${hop.label.toLowerCase()}`}>
                        {hop.label}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

    </motion.div>
  );
};

export default TraceRoute;