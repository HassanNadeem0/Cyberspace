import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiCalendar, FiActivity, FiLogOut, FiGlobe, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';
import axios from 'axios';

const UserProfile = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [profileLoading, setProfileLoading] = useState(true);

  useEffect(() => {
    fetchSearchHistory();
  }, []);

  const fetchSearchHistory = async () => {
    try {
      const response = await axios.get('http://13.59.45.194:5000/api/search-history');
      setSearchHistory(response.data.history || []);
    } catch (error) {
      console.error('Error fetching search history:', error);
      toast.error('Failed to load search history');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleLogout = () => {
    setLoading(true);
    setTimeout(() => {
      onLogout();
      toast.success('Logged out successfully');
    }, 500);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getQueryTypeIcon = (type) => {
    switch (type) {
      case 'ip_trace':
        return <FiActivity size={16} />;
      case 'dns_lookup':
        return <FiGlobe size={16} />;
      default:
        return <FiSearch size={16} />;
    }
  };

  const getQueryTypeLabel = (type) => {
    switch (type) {
      case 'ip_trace':
        return 'IP Trace';
      case 'dns_lookup':
        return 'DNS Lookup';
      default:
        return 'Search';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="profile-page"
    >
      <div className="profile-container">
        <div className="profile-card">
          {/* Profile Header */}
          <div className="profile-header">
            <div className="profile-avatar">
              <FiUser size={32} />
            </div>
            <div className="profile-info">
              <h2>{user?.username || 'User'}</h2>
              <div className="user-role">{user?.role || 'User'}</div>
            </div>
          </div>

          {/* Profile Tabs */}
          <div className="profile-tabs">
            <button
              className={`profile-tab ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <FiUser size={16} />
              Profile
            </button>
            <button
              className={`profile-tab ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              <FiActivity size={16} />
              Search History
            </button>
          </div>

          {/* Profile Content */}
          <div className="profile-content">
            {activeTab === 'profile' && (
              <div className="profile-details">
                <div className="detail-item">
                  <FiUser size={16} />
                  <div>
                    <label>Username</label>
                    <span>{user?.username || 'N/A'}</span>
                  </div>
                </div>
                <div className="detail-item">
                  <FiMail size={16} />
                  <div>
                    <label>Email</label>
                    <span>{user?.email || 'N/A'}</span>
                  </div>
                </div>
                <div className="detail-item">
                  <FiCalendar size={16} />
                  <div>
                    <label>Member Since</label>
                    <span>{user?.created_at ? formatDate(user.created_at) : 'N/A'}</span>
                  </div>
                </div>
                <div className="detail-item">
                  <FiActivity size={16} />
                  <div>
                    <label>Role</label>
                    <span className="role-badge">{user?.role || 'User'}</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'history' && (
              <div className="search-history">
                {profileLoading ? (
                  <div className="loading-state">
                    <div className="loading-spinner"></div>
                    <p>Loading search history...</p>
                  </div>
                ) : searchHistory.length > 0 ? (
                  <div className="history-list">
                    {searchHistory.map((item, index) => (
                      <div key={index} className="history-item">
                        <div className="history-icon">
                          {getQueryTypeIcon(item.query_type)}
                        </div>
                        <div className="history-content">
                          <div className="history-header">
                            <span className="history-type">{getQueryTypeLabel(item.query_type)}</span>
                            <span className="history-date">{formatDate(item.timestamp)}</span>
                          </div>
                          <div className="history-query">
                            <strong>Query:</strong> {item.query_value}
                          </div>
                          <div className="history-result">
                            <strong>Result:</strong> {item.result_summary}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <FiActivity size={48} />
                    <h3>No search history yet</h3>
                    <p>Your search history will appear here once you start using the tools.</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Profile Actions */}
          <div className="profile-actions">
            <button
              onClick={handleLogout}
              disabled={loading}
              className="logout-button"
            >
              <FiLogOut size={16} />
              {loading ? 'Signing out...' : 'Sign Out'}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default UserProfile; 