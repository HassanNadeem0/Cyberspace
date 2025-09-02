import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import L from 'leaflet';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { FiMapPin, FiSearch, FiGlobe, FiClock, FiWifi } from 'react-icons/fi';
import toast from 'react-hot-toast';

// Fix Leaflet default icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Component to refresh map view when position changes
const MapRefresher = ({ position }) => {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.setView(position, 13);
    }
  }, [position, map]);
  return null;
};

// Function to validate IP address format
const isIpAddress = (input) => {
  const ipRegex = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/;
  return ipRegex.test(input);
};

const IPTracker = ({ user }) => {
  const [position, setPosition] = useState(null);
  const [address, setAddress] = useState(null);
  const [ipAddress, setIpAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showCoordsPopup, setShowCoordsPopup] = useState(false);

  // Fetch user's IP on initial load
  useEffect(() => {
    fetchUserIP();
  }, []);

  const fetchUserIP = async () => {
    setLoading(true);
    try {
      const res = await fetch('https://api.ipify.org?format=json');
      const data = await res.json();
      setIpAddress(data.ip);
      await fetchIPData(data.ip);
    } catch (err) {
      setError("Failed to fetch user's IP");
      toast.error("Failed to fetch user's IP");
    } finally {
      setLoading(false);
    }
  };

  const fetchIPData = async (ip) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `https://geo.ipify.org/api/v2/country,city?apiKey=at_yCE146NnItyazZvj6QzxLE0bnZxAX&ipAddress=${ip}`
      );
      if (!res.ok) throw new Error("API request failed");
      const data = await res.json();
      setAddress(data);
      if (data?.location?.lat && data?.location?.lng) {
        setPosition([data.location.lat, data.location.lng]);
      } else {
        setError("No geolocation data available");
        toast.error("No geolocation data available");
      }
    } catch (err) {
      setError("Error fetching IP data");
      toast.error("Error fetching IP data");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setIpAddress(e.target.value);
  };

  const handleSearch = () => {
    if (ipAddress) {
      if (isIpAddress(ipAddress)) {
        fetchIPData(ipAddress);
      } else {
        // For domains, we'll use a mock response since we don't have backend
        toast.info("Domain resolution requires backend service");
        setError("Domain resolution requires backend service");
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const toggleCoordsPopup = () => {
    setShowCoordsPopup(!showCoordsPopup);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="ip-tracker-page"
    >
      {/* Header Section */}
      <div className="tracker-header">
        <div className="header-content">
          <div className="header-text">
            <h1>IP Address Tracker</h1>
            <p>Track any IP address and get detailed geolocation information</p>
          </div>
          <div className="header-icon">
            <FiGlobe size={48} />
          </div>
        </div>
      </div>

      {/* Search Section */}
      <div className="search-section">
        <div className="search-container">
          <div className="search-input-wrapper">
            <FiSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search for any IP Address (e.g., 8.8.8.8)"
              value={ipAddress}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              disabled={loading}
              className="search-input"
            />
            <button
              className="search-button"
              onClick={handleSearch}
              disabled={loading || !ipAddress}
            >
              {loading ? "Searching..." : "Search"}
            </button>
          </div>
          {error && <p className="error-message">{error}</p>}
        </div>
      </div>

      {/* Info Cards */}
      {address && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="info-section"
        >
          <div className="info-grid">
            <div className="info-card">
              <div className="info-icon">
                <FiMapPin size={24} />
              </div>
              <div className="info-content">
                <h3>IP ADDRESS</h3>
                <p>{address?.ip || "N/A"}</p>
              </div>
            </div>
            
            <div className="info-card">
              <div className="info-icon">
                <FiGlobe size={24} />
              </div>
              <div className="info-content">
                <h3>LOCATION</h3>
                <p>
                  {address?.location
                    ? `${address.location.city}, ${address.location.region}, ${address.location.country}`
                    : "N/A"}
                </p>
              </div>
            </div>
            
            <div className="info-card">
              <div className="info-icon">
                <FiClock size={24} />
              </div>
              <div className="info-content">
                <h3>TIMEZONE</h3>
                <p>{address?.location?.timezone || "N/A"}</p>
              </div>
            </div>
            
            <div className="info-card">
              <div className="info-icon">
                <FiWifi size={24} />
              </div>
              <div className="info-content">
                <h3>ISP</h3>
                <p>{address?.isp || "N/A"}</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Map Section */}
      <div className="map-section">
        <div className="map-container">
          {position ? (
            <MapContainer
              center={position}
              zoom={13}
              scrollWheelZoom={true}
              style={{ height: "500px", width: "100%" }}
              className="map"
            >
              <TileLayer
                attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapRefresher position={position} />
              <Marker position={position}>
                <Popup>
                  <div className="popup-content">
                    {address?.location
                      ? `${address.location.city}, ${address.location.country}`
                      : "IP Location"}
                  </div>
                </Popup>
              </Marker>
            </MapContainer>
          ) : (
            <div className="map-placeholder">
              <FiMapPin size={48} />
              <p>{loading ? "Loading Map..." : "Enter an IP address to see the map"}</p>
            </div>
          )}
          
          <div className="map-controls">
            <button
              className="coords-button"
              onClick={toggleCoordsPopup}
              disabled={!position}
            >
              Show Coordinates
            </button>
            {showCoordsPopup && position && (
              <div className="coords-popup">
                <p>Latitude: {position[0].toFixed(6)}</p>
                <p>Longitude: {position[1].toFixed(6)}</p>
                <button onClick={toggleCoordsPopup}>Close</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default IPTracker; 