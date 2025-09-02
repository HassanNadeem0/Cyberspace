import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine';
import 'leaflet-control-geocoder';
import L from 'leaflet';
import { FiMapPin, FiSearch, FiNavigation, FiInfo } from 'react-icons/fi';
import Person from '../../assets/person.svg';
import Hospital from '../../assets/hospital.svg';

const hospitals = [
    { name: "Abdullah Medical Complex", lat: 31.967, lng: 73.970 },
    { name: "Butt Eye Hospital", lat: 32.436, lng: 74.116 },
    { name: "Fatima Bashir Hospital", lat: 32.297, lng: 74.149 },
    { name: "Iqra Medical Complex", lat: 32.4427, lng: 74.1233 },
    { name: "Muhammad Islam Teaching Hospital", lat: 32.0305, lng: 74.2362 },
    { name: "Rathore Institute of Eye & Medical Complex", lat: 32.1027, lng: 74.2053 },
    { name: "Salamat Hospital & Health Care Center", lat: 32.1635, lng: 74.2088 },
    { name: "Wazirabad Institute of Cardiology", lat: 32.4103, lng: 74.1233 },
    { name: "City Hospital", lat: 32.585, lng: 74.076 },
    { name: "Doctor's Hospital", lat: 32.590, lng: 74.076 },
    { name: "Muzammil Eye Care", lat: 32.562, lng: 74.052 },
    { name: "Shifa Hospital", lat: 32.585, lng: 74.076 },
    { name: "Subhan Hospital", lat: 32.818, lng: 73.857 },
    { name: "Talat Hospital", lat: 32.596, lng: 74.079 },
    { name: "Kamran Surgical & Gynae Hospital", lat: 32.073, lng: 73.713 },
    { name: "Saqib Bashir Poly Clinic Hafizabad", lat: 32.054, lng: 73.677 },
    { name: "Zam Zam Hospital Hafizabad", lat: 32.058, lng: 73.701 },
    { name: "Bashir Begum Surgical & General Hospital", lat: 32.435, lng: 73.576 },
    { name: "Khokhar Hospital, Mandi Bahauddin", lat: 32.567, lng: 73.475 },
    { name: "Shahzaib Surgical", lat: 32.435, lng: 73.580 },
    { name: "Zafar Surgical Hospital", lat: 32.585, lng: 73.338 },
    { name: "Akram Hospital Narowal", lat: 32.260, lng: 75.169 },
    { name: "Ali Hospital", lat: 32.106, lng: 74.874 },
    { name: "Ch. Sarwar Hospital", lat: 32.104, lng: 74.874 },
    { name: "Hassan Medical And Surgical Hospital", lat: 32.339, lng: 74.908 },
    { name: "Safeena Hospital", lat: 32.094, lng: 74.883 },
    { name: "Shafiq Hospital", lat: 32.106, lng: 74.873 },
    { name: "Shukardin Surgical Hospital", lat: 32.094, lng: 74.876 },
    { name: "Sughra Shafi Medical Complex", lat: 32.116, lng: 74.853 },
    { name: "Zohra Surgical And Children Hospital", lat: 32.260, lng: 75.159 },
    { name: "Aamina Hospital", lat: 32.503, lng: 74.551 },
    { name: "Al Noor Hospital", lat: 32.247, lng: 74.661 },
    { name: "Idrees Hospital", lat: 32.507, lng: 74.554 },
    { name: "Imran Idrees Teaching Hospital", lat: 32.458, lng: 74.504 },
    { name: "Islam Teaching Hospital", lat: 32.435, lng: 74.578 },
    { name: "Gujranwala Medical Complex", lat: 32.2054804, lng: 74.1761966},
    { name: "Civil Hospital Gujranwala", lat: 32.1693925, lng: 74.1913992},
    { name: "DHQ Hospital Gujranwala", lat: 32.1689614, lng: 74.1915749},
    { name: "Gondal Hospital Gujranwala", lat: 32.1691036, lng: 74.1926109},
    { name: "Jinnah Memorial Trust Hospital", lat: 32.1732684, lng: 74.1765647},
    { name: "Social Security Hospital Gujranwala", lat: 32.1727516, lng: 74.1774738},
    { name: "Model Care Hospital", lat: 32.176574, lng: 74.1822551},
];

const HospitalFinder = ({ user }) => {
    const [userLocation, setUserLocation] = useState(null);
    const [nearestHospital, setNearestHospital] = useState(null);
    const [position, setPosition] = useState(null);
    const [distance, setDistance] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const mapRef = useRef();

    const calculateDistance = (lat1, lng1, lat2, lng2) => {
        const toRad = (x) => (x * Math.PI) / 180;
        const R = 6371;

        const dLat = toRad(lat2 - lat1);
        const dLng = toRad(lng2 - lng1);

        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRad(lat1)) *
            Math.cos(toRad(lat2)) *
            Math.sin(dLng / 2) *
            Math.sin(dLng / 2);

        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    };

    useEffect(() => {
        const getLocation = () => {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        const { latitude, longitude } = position.coords;
                        setUserLocation({ latitude, longitude });
                        setPosition([latitude, longitude]);
                        findNearestHospital(latitude, longitude);
                        setLoading(false);
                    },
                    (error) => {
                        console.error("Error obtaining location:", error);
                        setError("Unable to get your location. Please enable location services.");
                        setLoading(false);
                    }
                );
            } else {
                setError("Geolocation is not supported by this browser.");
                setLoading(false);
            }
        };

        getLocation();
    }, []);

    const findNearestHospital = (lat, lng) => {
        let closest = null;
        let closestDistance = Infinity;

        hospitals.forEach((hospital) => {
            const dist = calculateDistance(lat, lng, hospital.lat, hospital.lng);

            if (dist < closestDistance) {
                closestDistance = dist;
                closest = hospital;
            }
        });

        setNearestHospital(closest);
        setDistance(closestDistance.toFixed(2));
    };

    useEffect(() => {
        if (mapRef.current && position && nearestHospital) {
            const map = mapRef.current;
            const routingControl = L.Routing.control({
                waypoints: [
                    L.latLng(position[0], position[1]),
                    L.latLng(nearestHospital.lat, nearestHospital.lng),
                ],
                lineOptions: {
                    styles: [{ color: '#0078ff', weight: 5, opacity: 0.8 }],
                    addWaypoints: false,
                },
                routeWhileDragging: false,
                createMarker: () => null,
                geocoder: null,
            }).addTo(map);

            return () => {
                map.removeControl(routingControl);
            };
        }
    }, [position, nearestHospital]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="hospital-finder-page"
        >
            {/* Header Section */}
            <div className="hospital-header">
                <div className="header-content">
                    <div className="header-text">
                        <h1>Hospital Finder</h1>
                        <p>Find nearby hospitals and medical facilities</p>
                    </div>
                    <div className="header-icon">
                        <FiSearch size={48} />
                    </div>
                </div>
            </div>

            {/* Info Section */}
            <div className="info-section">
                <div className="info-card">
                    <FiInfo size={20} />
                    <p>This feature uses your current location to find the nearest hospitals. Please allow location access.</p>
                </div>
            </div>

            {/* Main Content */}
            <div className="hospital-content">
                {loading ? (
                    <div className="loading-section">
                        <div className="loading-spinner"></div>
                        <p>Getting your location...</p>
                    </div>
                ) : error ? (
                    <div className="error-section">
                        <p>{error}</p>
                    </div>
                ) : userLocation ? (
                    <div className="hospital-map-section">
                        <div className="map-container">
                            <MapContainer
                                ref={mapRef}
                                center={[userLocation.latitude, userLocation.longitude]}
                                zoom={13}
                                style={{ height: '500px', width: '100%' }}
                                className="hospital-map"
                            >
                                <TileLayer
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                    attribution="&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors"
                                />
                                {position && (
                                    <Marker
                                        position={position}
                                        icon={L.icon({
                                            iconUrl: Person,
                                            iconSize: [20, 25],
                                        })}
                                    >
                                        <Tooltip direction="top" offset={[0, -10]} permanent>
                                            <div><strong>You</strong></div>
                                        </Tooltip>
                                    </Marker>
                                )}
                                {nearestHospital && (
                                    <Marker
                                        position={[nearestHospital.lat, nearestHospital.lng]}
                                        icon={L.icon({
                                            iconUrl: Hospital,
                                            iconSize: [50, 55],
                                        })}
                                    >
                                        <Tooltip direction="top" offset={[0, -10]} permanent>
                                            <div>
                                                <strong>{nearestHospital.name}</strong><br />
                                                Distance: <span style={{ color: '#0078ff' }}>{distance} km</span>
                                            </div>
                                        </Tooltip>
                                    </Marker>
                                )}
                            </MapContainer>
                        </div>

                        {/* Hospital Info */}
                        {nearestHospital && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="hospital-info"
                            >
                                <h2>Nearest Hospital</h2>
                                <div className="hospital-details">
                                    <h3>{nearestHospital.name}</h3>
                                    <p><FiNavigation size={16} /> Distance: {distance} km</p>
                                    <p><FiMapPin size={16} /> Coordinates: {nearestHospital.lat.toFixed(4)}, {nearestHospital.lng.toFixed(4)}</p>
                                </div>
                            </motion.div>
                        )}
                    </div>
                ) : (
                    <div className="no-location">
                        <p>Unable to determine your location</p>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default HospitalFinder; 