import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiShield, FiSearch, FiCheckCircle, FiXCircle, FiAlertTriangle, FiClock, FiLock, FiCalendar, FiUser } from 'react-icons/fi';
import toast from 'react-hot-toast';
import axios from 'axios';

const SSLChecker = () => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  const checkSSL = async () => {
    if (!url) {
      toast.error('Please enter a URL to check');
      return;
    }

    setLoading(true);
    setResults(null);

    try {
      // Debug localStorage contents
      console.log('All localStorage keys:', Object.keys(localStorage));
      console.log('token value:', localStorage.getItem('token'));
      console.log('user value:', localStorage.getItem('user'));
      
      // Get token from localStorage
      const token = localStorage.getItem('token');
      console.log('Token from localStorage:', token ? 'Token exists' : 'No token');
      
      if (!token) {
        toast.error('Please login to use SSL checker');
        return;
      }

      console.log('Making SSL check request for URL:', url);

      // Real API call to backend with authentication
      const response = await axios.post('http://13.59.45.194:5000/api/ssl-check', {
        url: url
      }, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      setResults(response.data);
      toast.success('SSL check completed!');
    } catch (error) {
      console.error('SSL check error:', error);
      if (error.response && error.response.data && error.response.data.error) {
        toast.error(error.response.data.error);
      } else if (error.message) {
        toast.error(`SSL check failed: ${error.message}`);
      } else {
      toast.error('SSL check failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const getGradeColor = (grade) => {
    switch (grade) {
      case 'A+':
      case 'A':
        return 'text-green-600 bg-green-100';
      case 'B':
        return 'text-yellow-600 bg-yellow-100';
      case 'C':
        return 'text-orange-600 bg-orange-100';
      case 'D':
      case 'F':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    if (score >= 50) return 'text-orange-600';
    return 'text-red-600';
  };

  const getDaysUntilExpiry = (validTo) => {
    const expiry = new Date(validTo);
    const now = new Date();
    const diffTime = expiry - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="ssl-checker-page"
    >
      {/* Header Section */}
      <div className="cyber-header">
        <div className="header-content">
          <div className="header-text">
            <h1>SSL Certificate Checker</h1>
            <p>Comprehensive SSL/TLS certificate analysis and security assessment</p>
          </div>
          <div className="header-icon">
            <FiLock size={48} />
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
              placeholder="Enter website URL to check SSL (e.g., google.com)"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && checkSSL()}
              disabled={loading}
              className="search-input"
            />
            <button
              className="search-button"
              onClick={checkSSL}
              disabled={loading || !url}
            >
              {loading ? 'Checking SSL...' : 'Check SSL Certificate'}
            </button>
          </div>
        </div>
      </div>

      {/* Results Section */}
      {results && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="results-section"
        >
          <h2>SSL Certificate Analysis</h2>
          
          {/* URL and Overall Grade */}
          <div className="overview-section">
            <div className="url-display">
              <h3>Analyzed URL</h3>
              <p className="url-text">{results.url}</p>
            </div>
            
            <div className="grade-section">
              <div className="grade-card">
                <h3>Security Grade</h3>
                <div className={`grade-value ${getGradeColor(results.grade)}`}>
                  {results.grade}
                </div>
                <div className={`grade-score ${getScoreColor(results.score)}`}>
                  Score: {results.score}/100
                </div>
              </div>
            </div>
          </div>

          {/* Certificate Details */}
          <div className="certificate-section">
            <h3>Certificate Information</h3>
            <div className="certificate-grid">
              <div className="cert-field">
                <label>Subject Common Name</label>
                <p>{results.certificate.subject.commonName}</p>
              </div>
              <div className="cert-field">
                <label>Issuer</label>
                <div className="issuer-details">
                  <p><strong>Common Name:</strong> {results.certificate.issuer.commonName}</p>
                  <p><strong>Organization:</strong> {results.certificate.issuer.organizationName}</p>
                  <p><strong>Country:</strong> {results.certificate.issuer.countryName}</p>
                  <p><strong>Unit:</strong> {results.certificate.issuer.organizationalUnitName}</p>
                </div>
              </div>
              <div className="cert-field">
                <label>Valid From</label>
                <p>{formatDate(results.certificate.validFrom)}</p>
              </div>
              <div className="cert-field">
                <label>Valid To</label>
                <p>{formatDate(results.certificate.validTo)}</p>
              </div>
              <div className="cert-field">
                <label>Days Until Expiry</label>
                <p className={results.certificate.daysUntilExpiry < 30 ? 'text-red-600 font-semibold' : 'text-green-600'}>
                  {results.certificate.daysUntilExpiry} days
                  {results.certificate.daysUntilExpiry < 30 && (
                    <span className="ml-2 text-red-500">⚠️ Expiring soon!</span>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* TLS/Cipher Information */}
          <div className="tls-section">
            <h3>TLS Configuration</h3>
            <div className="tls-grid">
              <div className="tls-field">
                <label>TLS Version</label>
                <p>{results.tls_version}</p>
              </div>
              <div className="tls-field">
                <label>Cipher Suite</label>
                <p>{results.cipher.name}</p>
              </div>
              <div className="tls-field">
                <label>Cipher Strength</label>
                <p>{results.cipher.bits} bits</p>
              </div>
              <div className="tls-field">
                <label>Protocol</label>
                <p>{results.cipher.protocol}</p>
              </div>
            </div>
          </div>

          {/* Security Features */}
          <div className="features-section">
            <h3>Security Features</h3>
            <div className="features-grid">
              <div className="feature-item">
                <span className="feature-label">HSTS (HTTP Strict Transport Security)</span>
                <span className={`feature-status ${results.hsts ? 'enabled' : 'disabled'}`}>
                  {results.hsts ? (
                    <>
                      <FiCheckCircle size={16} className="mr-2" />
                      Enabled
                    </>
                  ) : (
                    <>
                      <FiXCircle size={16} className="mr-2" />
                      Disabled
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Security Assessment */}
          <div className="assessment-section">
            <h3>Security Assessment</h3>
            <div className="assessment-content">
              <div className="assessment-item">
                <div className="assessment-header">
                  <FiShield size={20} />
                  <span>Overall Security Score</span>
                </div>
                <div className={`assessment-score ${getScoreColor(results.score)}`}>
                  {results.score}/100
                </div>
                <div className="assessment-description">
                  {results.score >= 90 && "Excellent security configuration"}
                  {results.score >= 70 && results.score < 90 && "Good security with room for improvement"}
                  {results.score >= 50 && results.score < 70 && "Moderate security - improvements recommended"}
                  {results.score < 50 && "Poor security - immediate attention required"}
                </div>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div className="recommendations-section">
            <h3>Recommendations</h3>
            <ul className="recommendations-list">
              {results.score < 90 && (
                <li className="recommendation-item">
                  <FiCheckCircle size={16} />
                  Consider upgrading to TLS 1.3 for better security
                </li>
              )}
              {!results.hsts && (
                <li className="recommendation-item">
                  <FiCheckCircle size={16} />
                  Enable HSTS to prevent protocol downgrade attacks
                </li>
              )}
              {results.certificate.daysUntilExpiry < 90 && (
                <li className="recommendation-item">
                  <FiAlertTriangle size={16} />
                  Certificate expires in {results.certificate.daysUntilExpiry} days - plan for renewal
                </li>
              )}
              {results.cipher.bits < 256 && (
                <li className="recommendation-item">
                  <FiCheckCircle size={16} />
                  Consider using stronger cipher suites (256-bit or higher)
                </li>
              )}
            </ul>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default SSLChecker; 