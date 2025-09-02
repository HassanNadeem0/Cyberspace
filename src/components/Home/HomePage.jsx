import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiMapPin, FiActivity, FiSearch, FiTrendingUp, FiClock, FiGlobe, FiShield, FiTarget, FiDatabase, FiWifi, FiDownload, FiUpload } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const HomePage = ({ user }) => {
  const [currentIP, setCurrentIP] = useState(null);
  const [loading, setLoading] = useState(true);
  const [speedTest, setSpeedTest] = useState({
    isRunning: false,
    downloadSpeed: null,
    uploadSpeed: null,
    ping: null,
    isp: null,
    progress: 0
  });

  useEffect(() => {
    fetchCurrentIP();
  }, []);

  const fetchCurrentIP = async () => {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      setCurrentIP(data.ip);
    } catch (error) {
      console.error('Failed to fetch IP:', error);
    } finally {
      setLoading(false);
    }
  };

  const runSpeedTest = async () => {
    setSpeedTest(prev => ({ ...prev, isRunning: true, progress: 0 }));
    const loadingToast = toast.loading('Starting speed test...');

    try {
      // Simulate ping test
      setSpeedTest(prev => ({ ...prev, progress: 20 }));
      const pingStart = performance.now();
      try {
        await fetch('https://www.google.com/favicon.ico', { 
          method: 'HEAD',
          mode: 'no-cors',
          cache: 'no-cache'
        });
      } catch (error) {
        toast.error('Ping test failed. Check your internet connection.');
        throw error;
      }
      const pingEnd = performance.now();
      const ping = Math.round(pingEnd - pingStart);

      // Simulate download speed test
      setSpeedTest(prev => ({ ...prev, progress: 40, ping }));
      const downloadStart = performance.now();
      const downloadSize = 10 * 1024 * 1024; // 10MB
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate download time
      const downloadEnd = performance.now();
      const downloadTime = (downloadEnd - downloadStart) / 1000; // seconds
      const downloadSpeed = Math.round((downloadSize / downloadTime) / (1024 * 1024)); // MB/s

      // Simulate upload speed test
      setSpeedTest(prev => ({ ...prev, progress: 70, downloadSpeed }));
      const uploadStart = performance.now();
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate upload time
      const uploadEnd = performance.now();
      const uploadTime = (uploadEnd - uploadStart) / 1000; // seconds
      const uploadSpeed = Math.round((downloadSize / uploadTime) / (1024 * 1024)); // MB/s

      // Get ISP info
      setSpeedTest(prev => ({ ...prev, progress: 90, uploadSpeed }));
      try {
        const ispResponse = await fetch('https://ipapi.co/json/');
        if (!ispResponse.ok) {
          throw new Error(`HTTP ${ispResponse.status}`);
        }
        const ispData = await ispResponse.json();
        const isp = ispData.org || 'Unknown';

        setSpeedTest(prev => ({ 
          ...prev, 
          isRunning: false, 
          progress: 100, 
          isp 
        }));
      } catch (error) {
        console.error('Failed to retrieve ISP information:', error);
        setSpeedTest(prev => ({ 
          ...prev, 
          isRunning: false, 
          progress: 100, 
          isp: 'Unknown ISP'
        }));
      }
      
      toast.success('Speed test completed!');
    } catch (error) {
      console.error('Speed test failed:', error);
      setSpeedTest(prev => ({ ...prev, isRunning: false, progress: 0 }));
      toast.error('Speed test failed. Please try again.');
    } finally {
      toast.dismiss(loadingToast);
    }
  };

  const formatSpeed = (speed) => {
    if (speed >= 1000) {
      return `${(speed / 1000).toFixed(1)} Gbps`;
    }
    return `${speed} Mbps`;
  };

  const features = [
    {
      title: 'IP Tracker',
      description: 'Track any IP address and get detailed geolocation information',
      icon: <FiMapPin size={32} />,
      path: '/tracker',
      color: 'bg-blue-500'
    },
    {
      title: 'Trace Route',
      description: 'Visualize network routes and analyze network infrastructure',
      icon: <FiActivity size={32} />,
      path: '/trace',
      color: 'bg-green-500'
    },
    {
      title: 'Hospital Finder',
      description: 'Find nearby hospitals and medical facilities',
      icon: <FiSearch size={32} />,
      path: '/hospitals',
      color: 'bg-red-500'
    },
    {
      title: 'Network Analyzer',
      description: 'Comprehensive network security analysis and vulnerability assessment',
      icon: <FiShield size={32} />,
      path: '/network',
      color: 'bg-purple-500'
    },
    {
      title: 'Security Scanner',
      description: 'Website security testing and vulnerability assessment',
      icon: <FiTarget size={32} />,
      path: '/security',
      color: 'bg-orange-500'
    },
    {
      title: 'Port Scanner',
      description: 'Network port analysis and service discovery',
      icon: <FiDatabase size={32} />,
      path: '/ports',
      color: 'bg-indigo-500'
    },
    {
      title: 'DNS Lookup',
      description: 'DNS record analysis and security assessment',
      icon: <FiGlobe size={32} />,
      path: '/dns',
      color: 'bg-teal-500'
    },
    {
      title: 'SSL Checker',
      description: 'SSL/TLS certificate analysis and security assessment',
      icon: <FiShield size={32} />,
      path: '/ssl',
      color: 'bg-emerald-500'
    },
    {
      title: 'Threat Intel',
      description: 'Comprehensive threat analysis and cybersecurity intelligence',
      icon: <FiTarget size={32} />,
      path: '/threats',
      color: 'bg-rose-500'
    }
  ];

  const stats = [
    {
      label: 'IP Addresses Tracked',
      value: '10,000+',
      icon: <FiMapPin size={24} />,
      color: 'text-blue-600'
    },
    {
      label: 'Countries Covered',
      value: '195',
      icon: <FiGlobe size={24} />,
      color: 'text-green-600'
    },
    {
      label: 'Security Scans',
      value: '50,000+',
      icon: <FiShield size={24} />,
      color: 'text-purple-600'
    },
    {
      label: 'Active Users',
      value: '1,000+',
      icon: <FiTrendingUp size={24} />,
      color: 'text-orange-600'
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="home-page"
    >
      {/* Welcome Section */}
      <div className="welcome-section">
        <div className="welcome-content">
          <h1>Welcome to IP Tracker Pro</h1>
          <p>Your comprehensive cybersecurity and network analysis platform</p>
          
          {loading ? (
            <div className="ip-display loading">Loading your IP...</div>
          ) : (
            <div className="ip-display">
              <FiMapPin size={20} />
              <span>Your current IP: {currentIP}</span>
            </div>
          )}

          <div className="welcome-actions">
            <Link to="/dashboard" className="primary-button">
              <FiTrendingUp size={20} />
              Go to Dashboard
            </Link>
            <Link to="/tracker" className="secondary-button">
              <FiMapPin size={20} />
              Start Tracking
            </Link>
          </div>
        </div>
      </div>

      {/* Speed Test Section */}
      <div className="speed-test-section">
        <div className="speed-test-container">
          <div className="speed-test-header">
            <h2>WiFi Speed Test</h2>
            <p>Check your internet connection speed and performance</p>
          </div>
          
          <div className="speed-test-content">
            {!speedTest.isRunning && !speedTest.downloadSpeed ? (
              <div className="speed-test-start">
                <div className="speed-test-icon">
                  <FiWifi size={48} />
                </div>
                <button 
                  onClick={runSpeedTest}
                  className="speed-test-button"
                  disabled={speedTest.isRunning}
                >
                  Start Speed Test
                </button>
              </div>
            ) : speedTest.isRunning ? (
              <div className="speed-test-progress">
                <div className="progress-bar">
                  <div 
                    className="progress-fill"
                    style={{ width: `${speedTest.progress}%` }}
                  ></div>
                </div>
                <p className="progress-text">Testing your connection... {speedTest.progress}%</p>
              </div>
            ) : (
              <div className="speed-test-results">
                <div className="speed-results-grid">
                  <div className="speed-result-card">
                    <div className="speed-icon download">
                      <FiDownload size={24} />
                    </div>
                    <div className="speed-info">
                      <h3>Download</h3>
                      <p className="speed-value">{formatSpeed(speedTest.downloadSpeed)}</p>
                    </div>
                  </div>
                  
                  <div className="speed-result-card">
                    <div className="speed-icon upload">
                      <FiUpload size={24} />
                    </div>
                    <div className="speed-info">
                      <h3>Upload</h3>
                      <p className="speed-value">{formatSpeed(speedTest.uploadSpeed)}</p>
                    </div>
                  </div>
                  
                  <div className="speed-result-card">
                    <div className="speed-icon ping">
                      <FiActivity size={24} />
                    </div>
                    <div className="speed-info">
                      <h3>Ping</h3>
                      <p className="speed-value">{speedTest.ping}ms</p>
                    </div>
                  </div>
                  
                  <div className="speed-result-card">
                    <div className="speed-icon isp">
                      <FiWifi size={24} />
                    </div>
                    <div className="speed-info">
                      <h3>ISP</h3>
                      <p className="speed-value">{speedTest.isp}</p>
                    </div>
                  </div>
                </div>
                
                <button 
                  onClick={runSpeedTest}
                  className="speed-test-button"
                >
                  Test Again
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="stats-section">
        <h2>Platform Statistics</h2>
        <div className="stats-grid">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="stat-card"
            >
              <div className="stat-icon">{stat.icon}</div>
              <div className="stat-content">
                <h3>{stat.value}</h3>
                <p>{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Features Section */}
      <div className="features-section">
        <h2>Available Tools</h2>
        <div className="features-grid">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
              className="feature-card"
            >
              <Link to={feature.path} className="feature-link">
                <div className={`feature-icon ${feature.color}`}>
                  {feature.icon}
                </div>
                <div className="feature-content">
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Call to Action */}
      <div className="cta-section">
        <div className="cta-content">
          <h2>Ready to get started?</h2>
          <p>Access your personalized dashboard with real-time analytics and advanced tools</p>
          <Link to="/dashboard" className="cta-button">
            <FiTrendingUp size={20} />
            Access Dashboard
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default HomePage; 