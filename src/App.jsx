import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUser, FiLogOut, FiMenu, FiX, FiMapPin, FiSearch, FiHome, FiActivity, FiShield, FiGlobe, FiDatabase, FiTarget, FiChevronDown, FiDownload, FiVideo } from 'react-icons/fi';
import './App.css';
import axios from 'axios';

// Import components
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import UserProfile from './components/Profile/UserProfile';
import HomePage from './components/Home/HomePage';
import IPTracker from './components/IPTracker/IPTracker';
import TraceRoute from './components/TraceRoute/TraceRoute';
import HospitalFinder from './components/HospitalFinder/HospitalFinder';
import Dashboard from './components/Dashboard/Dashboard';
import NetworkAnalyzer from './components/CyberSecurity/NetworkAnalyzer';
import SecurityScanner from './components/CyberSecurity/SecurityScanner';
import PortScanner from './components/CyberSecurity/PortScanner';
import DNSLookup from './components/CyberSecurity/DNSLookup';
import SSLChecker from './components/CyberSecurity/SSLChecker';
import ThreatIntel from './components/CyberSecurity/ThreatIntel';
// import UserActivity from './components/Activity/UserActivity';
import Downloader from "./components/Downloader/Download";
import ErrorBoundary from './components/ErrorBoundary';
import Space from './components/Cyberspace/Space';

// Navigation Component
const Navigation = ({ user, onLogout }) => {
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const location = useLocation();

  // Dropdown nav structure
  const navGroups = [
    {
      label: 'IP Tools',
      key: 'iptools',
      items: [
        { path: '/tracker', label: 'IP Tracker', icon: <FiMapPin size={20} /> },
        { path: '/trace', label: 'Trace Route', icon: <FiActivity size={20} /> },
        { path: '/dns', label: 'DNS Lookup', icon: <FiGlobe size={20} /> },
        { path: '/ssl', label: 'SSL Checker', icon: <FiShield size={20} /> },
      ],
    },
    {
      label: 'Cybersecurity',
      key: 'cyber',
      items: [
        { path: '/network', label: 'Network Analyzer', icon: <FiShield size={20} /> },
        { path: '/security', label: 'Security Scanner', icon: <FiTarget size={20} /> },
        { path: '/ports', label: 'Port Scanner', icon: <FiDatabase size={20} /> },
        { path: '/threats', label: 'Threat Intel', icon: <FiTarget size={20} /> },
      ],
    },
    {
      label: 'Other',
      key: 'other',
      items: [
        { path: '/dashboard', label: 'Dashboard', icon: <FiHome size={20} /> },
        { path: '/downloader', label: 'Downloader', icon: <FiDownload size={20} /> },
        { path: '/hospitals', label: 'Hospitals', icon: <FiSearch size={20} /> },
        { path: '/Cyberspace', label: 'Cyberspace', icon: <FiVideo size={20} /> }
      ],
    },
  ];

  // Flat nav for mobile
  const flatNavItems = navGroups.flatMap(g => g.items);

  // Dropdown open/close handlers
  const handleDropdown = (key) => {
    setOpenDropdown(openDropdown === key ? null : key);
  };
  const closeDropdowns = () => setOpenDropdown(null);

  return (
    <>
      <nav className="main-navigation" onMouseLeave={closeDropdowns}>
        <div className="nav-container">
          <div className="nav-brand">
            <Link to="/" className="brand-link">
              <img src="/src/assets/earth-logo.svg" alt="Logo" className="nav-logo" />
              <span className="brand-text">Cyberspace</span>
            </Link>
          </div>

          {/* Desktop Nav with Dropdowns */}
          <div className="nav-menu">
            {navGroups.map(group => (
              <div key={group.key} className="nav-dropdown">
                <button
                  className={`nav-link nav-dropdown-btn${openDropdown === group.key ? ' open' : ''}`}
                  onClick={() => handleDropdown(group.key)}
                  onMouseEnter={() => setOpenDropdown(group.key)}
                  type="button"
                >
                  {group.label}
                  <span className={`dropdown-caret${openDropdown === group.key ? ' open' : ''}`}>
                    <FiChevronDown size={16} />
                  </span>
                </button>
                <div className={`dropdown-menu${openDropdown === group.key ? ' show' : ''}`}
                  onMouseLeave={closeDropdowns}
                >
                  {group.items.map(item => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`dropdown-item${location.pathname === item.path ? ' active' : ''}`}
                      onClick={closeDropdowns}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="nav-user">
            <div className="user-info">
              <FiUser size={16} />
              <span>{user?.username}</span>
            </div>
            <Link to="/profile" className="profile-link">
              <FiUser size={20} />
            </Link>
            <button onClick={onLogout} className="logout-btn">
              <FiLogOut size={16} />
            </button>
            <button
              className="mobile-menu-toggle"
              onClick={() => setShowMobileMenu(!showMobileMenu)}
            >
              {showMobileMenu ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {showMobileMenu && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mobile-menu"
          >
            {flatNavItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`mobile-nav-link ${location.pathname === item.path ? 'active' : ''}`}
                onClick={() => setShowMobileMenu(false)}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            ))}
            <div className="mobile-user-section">
              <Link to="/profile" className="mobile-profile-link">
                <FiUser size={16} />
                Profile
              </Link>
              <button onClick={onLogout} className="mobile-logout-btn">
                <FiLogOut size={16} />
                Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

const ProtectedRoute = ({ children, isAuthenticated }) => {
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      verifyTokenAndGetUser(token);
    } else {
      setIsLoading(false);
    }
  }, []);

  const verifyTokenAndGetUser = async (token) => {
    try {
      const response = await axios.get('http://13.59.45.194:5000/api/profile');
      const userData = response.data;
      
      const roleResponse = await axios.get('http://13.59.45.194:5000/api/user/role');
      const roleData = roleResponse.data;
      
      const updatedUser = {
        ...userData,
        role: roleData.role
      };
      
      setIsAuthenticated(true);
      setUser(updatedUser);
      
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (error) {
      console.error('Token verification failed:', error);
      handleLogout();
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (data) => {
    axios.defaults.headers.common['Authorization'] = `Bearer ${data.access_token}`;
    
    try {
      const response = await axios.get('http://13.59.45.194:5000/api/profile');
      const userData = response.data;
      
      const roleResponse = await axios.get('http://13.59.45.194:5000/api/user/role');
      const roleData = roleResponse.data;
      
      const updatedUser = {
        ...userData,
        role: roleData.role
      };
      
      setIsAuthenticated(true);
      setUser(updatedUser);
      
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (error) {
      console.error('Failed to get user data:', error);
      setIsAuthenticated(true);
      setUser(data.user);
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
    }
  };

  const handleLogout = () => {
    delete axios.defaults.headers.common['Authorization'];
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUser(null);
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Verifying authentication...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <div className="auth-page">
          <Toaster position="top-right" />
          <Routes>
            <Route path="/login" element={<Login onLogin={handleLogin} />} />
            <Route path="/register" element={<Register />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </Router>
    );
  }

  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="app">
        <Toaster position="top-right" />
        <Navigation user={user} onLogout={handleLogout} />
        
        <main className="main-content">
          <AnimatePresence mode="wait">
            <Routes>
              <Route 
                path="/" 
                element={
                  <ProtectedRoute isAuthenticated={isAuthenticated}>
                    <ErrorBoundary>
                      <HomePage user={user} />
                    </ErrorBoundary>
                  </ProtectedRoute>
                } 
              />
               <Route 
                path="/downloader" 
                element={
                  <ProtectedRoute isAuthenticated={isAuthenticated}>
                    <ErrorBoundary>
                      <Downloader user={user} />
                    </ErrorBoundary>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute isAuthenticated={isAuthenticated}>
                    <ErrorBoundary>
                      <Dashboard user={user} />
                    </ErrorBoundary>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/tracker" 
                element={
                  <ProtectedRoute isAuthenticated={isAuthenticated}>
                    <IPTracker user={user} />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/trace" 
                element={
                  <ProtectedRoute isAuthenticated={isAuthenticated}>
                    <TraceRoute user={user} />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/hospitals" 
                element={
                  <ProtectedRoute isAuthenticated={isAuthenticated}>
                    <HospitalFinder user={user} />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/Cyberspace" 
                element={
                  <ProtectedRoute isAuthenticated={isAuthenticated}>
                    <Space user={user} />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/network" 
                element={
                  <ProtectedRoute isAuthenticated={isAuthenticated}>
                    <NetworkAnalyzer user={user} />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/security" 
                element={
                  <ProtectedRoute isAuthenticated={isAuthenticated}>
                    <SecurityScanner user={user} />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/ports" 
                element={
                  <ProtectedRoute isAuthenticated={isAuthenticated}>
                    <PortScanner user={user} />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/dns" 
                element={
                  <ProtectedRoute isAuthenticated={isAuthenticated}>
                    <DNSLookup user={user} />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/ssl" 
                element={
                  <ProtectedRoute isAuthenticated={isAuthenticated}>
                    <SSLChecker user={user} />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/threats" 
                element={
                  <ProtectedRoute isAuthenticated={isAuthenticated}>
                    <ThreatIntel user={user} />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute isAuthenticated={isAuthenticated}>
                    <UserProfile user={user} onLogout={handleLogout} />
                  </ProtectedRoute>
                } 
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>
        </main>
      </div>
    </Router>
  );
};

export default App;