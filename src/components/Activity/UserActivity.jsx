import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiActivity, FiSearch, FiClock, FiTrendingUp, FiGlobe } from 'react-icons/fi';
import axios from 'axios';
import toast from 'react-hot-toast';

const UserActivity = () => {
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserActivity();
  }, []);

  const fetchUserActivity = async () => {
    try {
      const response = await axios.get('http://13.59.45.194:5000/api/user-activity');
      setActivity(response.data);
    } catch (error) {
      console.error('Error fetching user activity:', error);
      toast.error('Failed to load activity data');
    } finally {
      setLoading(false);
    }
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

  const getSearchIcon = (queryType) => {
    switch (queryType) {
      case 'ip_trace':
        return <FiActivity size={16} />;
      case 'dns_lookup':
        return <FiSearch size={16} />;
      default:
        return <FiSearch size={16} />;
    }
  };

  const getSearchTypeLabel = (queryType) => {
    switch (queryType) {
      case 'ip_trace':
        return 'IP Trace';
      case 'dns_lookup':
        return 'DNS Lookup';
      default:
        return 'Search';
    }
  };

  if (loading) {
    return (
      <div className="activity-loading">
        <div className="loading-spinner"></div>
        <p>Loading your activity...</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="user-activity"
    >
      <div className="activity-header">
        <h2>Your Activity</h2>
        <p>Track your search history and activity</p>
      </div>

      <div className="activity-stats">
        <div className="stat-card">
          <div className="stat-icon">
            <FiTrendingUp size={24} />
          </div>
          <div className="stat-content">
            <h3>{activity?.total_searches || 0}</h3>
            <p>Total Searches</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <FiClock size={24} />
          </div>
          <div className="stat-content">
            <h3>{activity?.monthly_searches || 0}</h3>
            <p>This Month</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <FiGlobe size={24} />
          </div>
          <div className="stat-content">
            <h3>{activity?.countries_tracked || 0}</h3>
            <p>Countries Tracked</p>
          </div>
        </div>
      </div>

      <div className="recent-searches">
        <h3>Recent Searches</h3>
        {activity?.recent_searches && activity.recent_searches.length > 0 ? (
          <div className="search-list">
            {activity.recent_searches.map((search, index) => (
              <div key={index} className="search-item">
                <div className="search-icon">
                  {getSearchIcon(search.query_type)}
                </div>
                <div className="search-content">
                  <div className="search-header">
                    <span className="search-type">{getSearchTypeLabel(search.query_type)}</span>
                    <span className="search-date">{formatDate(search.timestamp)}</span>
                  </div>
                  <div className="search-query">
                    <strong>Query:</strong> {search.query_value}
                  </div>
                  <div className="search-result">
                    {search.result_summary}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-activity">
            <FiActivity size={48} />
            <h3>No searches yet</h3>
            <p>Start using the tools to see your activity here</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default UserActivity; 