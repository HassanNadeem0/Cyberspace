import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { FiMapPin, FiActivity, FiSearch, FiTrendingUp, FiClock, FiGlobe, FiShield, FiTarget, FiDatabase, FiUpload, FiBarChart2, FiPieChart, FiUsers, FiDownload, FiTrash2, FiEdit } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Chart, registerables } from 'chart.js';
import { useUserRole } from '../../hooks/useUserRole';

Chart.register(...registerables);

const Dashboard = ({ user }) => {
  const [currentIP, setCurrentIP] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [activity, setActivity] = useState(null);
  const [softwareList, setSoftwareList] = useState([]);
  const [uploadForm, setUploadForm] = useState({
    name: '',
    description: '',
    version: '',
    category: 'security',
    file: null
  });
  const [isUploading, setIsUploading] = useState(false);
  const [chartData, setChartData] = useState(null);
  const [pieData, setPieData] = useState(null);
  const [realTimeStats, setRealTimeStats] = useState(null);
  
  const lineChartRef = useRef(null);
  const pieChartRef = useRef(null);
  const lineChartInstance = useRef(null);
  const pieChartInstance = useRef(null);

  // Use the secure role hook instead of localStorage
  const { isAdmin, isLoading: roleLoading } = useUserRole();

  useEffect(() => {
    fetchCurrentIP();
    fetchUserActivity();
    fetchSoftwareList();
    fetchAnalyticsData();
    
    // Set up real-time updates every 30 seconds
    const interval = setInterval(() => {
      fetchAnalyticsData();
    }, 30000);
    
    return () => clearInterval(interval);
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

  const fetchUserActivity = async () => {
    try {
      const response = await axios.get('http://13.59.45.194:5000/api/user-activity');
      setActivity(response.data);
    } catch (error) {
      console.error('Error fetching user activity:', error);
    }
  };

  const fetchSoftwareList = async () => {
    try {
      const response = await axios.get('http://13.59.45.194:5000/api/software');
      setSoftwareList(response.data.software || []);
    } catch (error) {
      console.error('Error fetching software list:', error);
    }
  };

  const fetchAnalyticsData = async () => {
    try {
      // Fetch search trends
      const trendsResponse = await axios.get('http://13.59.45.194:5000/api/analytics/search-trends');
      setChartData(trendsResponse.data);
      
      // Fetch search types
      const typesResponse = await axios.get('http://13.59.45.194:5000/api/analytics/search-types');
      setPieData(typesResponse.data);
      
      // Fetch real-time stats
      const statsResponse = await axios.get('http://13.59.45.194:5000/api/analytics/real-time-stats');
      setRealTimeStats(statsResponse.data);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    }
  };

  useEffect(() => {
    if (activeTab === 'analytics' && chartData && lineChartRef.current) {
      createLineChart();
    }
  }, [activeTab, chartData]);

  useEffect(() => {
    if (activeTab === 'analytics' && pieData && pieChartRef.current) {
      createPieChart();
    }
  }, [activeTab, pieData]);

  const createLineChart = () => {
    if (lineChartInstance.current) {
      lineChartInstance.current.destroy();
    }

    const ctx = lineChartRef.current.getContext('2d');
    lineChartInstance.current = new Chart(ctx, {
      type: 'line',
      data: chartData,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
          },
          title: {
            display: true,
            text: 'Search Activity Trends'
          }
        },
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    });
  };

  const createPieChart = () => {
    if (pieChartInstance.current) {
      pieChartInstance.current.destroy();
    }

    const ctx = pieChartRef.current.getContext('2d');
    pieChartInstance.current = new Chart(ctx, {
      type: 'pie',
      data: pieData,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
          },
          title: {
            display: true,
            text: 'Search Type Distribution'
          }
        }
      }
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (max 50MB)
      if (file.size > 50 * 1024 * 1024) {
        alert('File size must be less than 50MB');
        return;
      }
      
      // Check file type
      const allowedTypes = [
        'application/x-msdownload', // .exe
        'application/vnd.android.package-archive', // .apk
        'application/zip', // .zip
        'application/x-zip-compressed', // .zip
        'application/octet-stream' // other binaries
      ];
      
      if (!allowedTypes.includes(file.type) && !file.name.match(/\.(exe|apk|zip|rar|7z)$/i)) {
        alert('Only .exe, .apk, .zip, .rar, .7z files are allowed');
        return;
      }
      
      setUploadForm(prev => ({ ...prev, file }));
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadForm.file || !uploadForm.name || !uploadForm.description) {
      alert('Please fill all required fields and select a file');
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', uploadForm.file);
    formData.append('name', uploadForm.name);
    formData.append('description', uploadForm.description);
    formData.append('version', uploadForm.version);
    formData.append('category', uploadForm.category);

    try {
      await axios.post('http://13.59.45.194:5000/api/software/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setUploadForm({
        name: '',
        description: '',
        version: '',
        category: 'security',
        file: null
      });
      
      fetchSoftwareList();
      alert('Software uploaded successfully!');
    } catch (error) {
      console.error('Error uploading software:', error);
      alert('Failed to upload software');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownload = async (softwareId, filename) => {
    try {
      const response = await axios.get(`http://13.59.45.194:5000/api/software/download/${softwareId}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error downloading software:', error);
      alert('Failed to download software');
    }
  };

  const handleDelete = async (softwareId) => {
    if (!confirm('Are you sure you want to delete this software?')) return;
    
    try {
      await axios.delete(`http://13.59.45.194:5000/api/software/${softwareId}`);
      fetchSoftwareList();
      alert('Software deleted successfully!');
    } catch (error) {
      console.error('Error deleting software:', error);
      alert('Failed to delete software');
    }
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
      title: 'DNS Lookup',
      description: 'DNS record analysis and security assessment',
      icon: <FiGlobe size={32} />,
      path: '/dns',
      color: 'bg-teal-500'
    },
    {
      title: 'Security Scanner',
      description: 'Website security testing and vulnerability assessment',
      icon: <FiShield size={32} />,
      path: '/security',
      color: 'bg-orange-500'
    }
  ];

  const stats = [
    {
      label: 'Total Searches',
      value: activity?.total_searches || 0,
      icon: <FiTrendingUp size={24} />,
      color: 'text-blue-600'
    },
    {
      label: 'This Month',
      value: activity?.monthly_searches || 0,
      icon: <FiClock size={24} />,
      color: 'text-green-600'
    },
    {
      label: 'Countries Tracked',
      value: activity?.countries_tracked || 0,
      icon: <FiGlobe size={24} />,
      color: 'text-purple-600'
    },
    {
      label: 'Active Sessions',
      value: '1',
      icon: <FiUsers size={24} />,
      color: 'text-orange-600'
    }
  ];

  const recentSearches = activity?.recent_searches?.slice(0, 5) || [];

  // Admin access is now handled by the useUserRole hook

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="dashboard"
    >
      {/* Welcome Section */}
      <div className="welcome-section">
        <div className="welcome-content">
          <h1>Welcome back, {user?.username || 'User'}!</h1>
          <p>Your cybersecurity command center</p>
          
          {loading ? (
            <div className="ip-display loading">Loading your IP...</div>
          ) : (
            <div className="ip-display">
              <FiMapPin size={20} />
              <span>Your current IP: {currentIP}</span>
            </div>
          )}
        </div>
      </div>

      {/* Dashboard Tabs */}
      <div className="dashboard-tabs">
        <button
          className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <FiBarChart2 size={20} />
          Overview
        </button>
        <button
          className={`tab-button ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          <FiPieChart size={20} />
          Analytics
        </button>
        <button
          className={`tab-button ${activeTab === 'tools' ? 'active' : ''}`}
          onClick={() => setActiveTab('tools')}
        >
          <FiShield size={20} />
          Tools
        </button>
        {!roleLoading && isAdmin && (
          <button
            className={`tab-button ${activeTab === 'admin-uploads' ? 'active' : ''}`}
            onClick={() => setActiveTab('admin-uploads')}
          >
            <FiUpload size={20} />
            Admin Uploads
          </button>
        )}
        <button
          className={`tab-button ${activeTab === 'software' ? 'active' : ''}`}
          onClick={() => setActiveTab('software')}
        >
          <FiDownload size={20} />
          Software Library
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'overview' && (
          <div className="overview-tab">
            {/* Stats Grid */}
            <div className="stats-section">
              <h2>Real-Time Statistics</h2>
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

            {/* Recent Activity */}
            <div className="recent-activity">
              <h2>Recent Searches</h2>
              <div className="activity-list">
                {recentSearches.length > 0 ? (
                  recentSearches.map((search, index) => (
                    <div key={index} className="activity-item">
                      <div className="activity-icon">
                        {search.query_type === 'ip_trace' ? <FiActivity size={16} /> : <FiSearch size={16} />}
                      </div>
                      <div className="activity-content">
                        <p>{search.query_value}</p>
                        <span>{new Date(search.timestamp).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty-activity">
                    <p>No recent searches</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="analytics-tab">
            <h2>Search Analytics</h2>
            
            {/* Real-time Stats */}
            {realTimeStats && (
              <div className="real-time-stats">
                <div className="stats-row">
                  <div className="stat-item">
                    <span className="stat-label">Today</span>
                    <span className="stat-value">{realTimeStats.today_searches}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">This Week</span>
                    <span className="stat-value">{realTimeStats.weekly_searches}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">This Month</span>
                    <span className="stat-value">{realTimeStats.monthly_searches}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Total</span>
                    <span className="stat-value">{realTimeStats.total_searches}</span>
                  </div>
                </div>
              </div>
            )}
            
            <div className="analytics-grid">
              <div className="chart-card">
                <h3>Search Trends (Last 30 Days)</h3>
                <div className="chart-container">
                  <canvas ref={lineChartRef} height="300"></canvas>
                </div>
              </div>
              <div className="chart-card">
                <h3>Search Type Distribution</h3>
                <div className="chart-container">
                  <canvas ref={pieChartRef} height="300"></canvas>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tools' && (
          <div className="tools-tab">
            <h2>Quick Access Tools</h2>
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
        )}

        {activeTab === 'admin-uploads' && !roleLoading && isAdmin && (
          <div className="admin-uploads-tab">
            <h2>Admin Software Upload</h2>
            <div className="upload-section">
              <div className="upload-form-card">
                <h3>Upload New Software</h3>
                <form onSubmit={handleUpload} className="upload-form">
                  <div className="form-group">
                    <label>Software Name *</label>
                    <input
                      type="text"
                      value={uploadForm.name}
                      onChange={(e) => setUploadForm(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter software name"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Description *</label>
                    <textarea
                      value={uploadForm.description}
                      onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Enter software description"
                      required
                    />
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>Version</label>
                      <input
                        type="text"
                        value={uploadForm.version}
                        onChange={(e) => setUploadForm(prev => ({ ...prev, version: e.target.value }))}
                        placeholder="e.g., 1.0.0"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Category</label>
                      <select
                        value={uploadForm.category}
                        onChange={(e) => setUploadForm(prev => ({ ...prev, category: e.target.value }))}
                      >
                        <option value="security">Security Tools</option>
                        <option value="network">Network Tools</option>
                        <option value="analysis">Analysis Tools</option>
                        <option value="utility">Utility Tools</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label>Software File *</label>
                    <input
                      type="file"
                      onChange={handleFileChange}
                      accept=".exe,.apk,.zip,.rar,.7z"
                      required
                    />
                    <small>Max size: 50MB. Supported: .exe, .apk, .zip, .rar, .7z</small>
                  </div>
                  
                  <button type="submit" className="upload-button" disabled={isUploading}>
                    {isUploading ? 'Uploading...' : 'Upload Software'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'software' && (
          <div className="software-tab">
            <h2>Software Library</h2>
            <div className="software-grid">
              {softwareList.length > 0 ? (
                softwareList.map((software) => (
                  <div key={software._id} className="software-card">
                    <div className="software-header">
                      <h3>{software.name}</h3>
                      <span className="software-category">{software.category}</span>
                    </div>
                    
                    <p className="software-description">{software.description}</p>
                    
                    <div className="software-meta">
                      <span>Version: {software.version || 'N/A'}</span>
                      <span>Size: {(software.size / 1024 / 1024).toFixed(2)} MB</span>
                      <span>Uploaded: {new Date(software.uploaded_at).toLocaleDateString()}</span>
                    </div>
                    
                    <div className="software-actions">
                      <button
                        onClick={() => handleDownload(software._id, software.filename)}
                        className="download-button"
                      >
                        <FiDownload size={16} />
                        Download
                      </button>
                      
                      {!roleLoading && isAdmin && (
                        <button
                          onClick={() => handleDelete(software._id)}
                          className="delete-button"
                        >
                          <FiTrash2 size={16} />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-software">
                  <p>No software available for download</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default Dashboard; 