import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiShield, FiSearch, FiTarget, FiAlertTriangle, FiCheckCircle, FiXCircle, FiInfo } from 'react-icons/fi';
import toast from 'react-hot-toast';

const SecurityScanner = ({ user }) => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [scanType, setScanType] = useState('quick');

  const scanTypes = [
    { id: 'quick', label: 'Quick Scan', description: 'Basic security checks', duration: '30s' },
    { id: 'full', label: 'Full Scan', description: 'Comprehensive security analysis', duration: '2m' },
    { id: 'custom', label: 'Custom Scan', description: 'Select specific tests', duration: '1m' }
  ];

  const performSecurityScan = async () => {
    if (!url) {
      toast.error('Please enter a URL to scan');
      return;
    }

    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      setUrl('https://' + url);
    }

    setLoading(true);
    setResults(null);

    try {
      // Simulate security scan
      await new Promise(resolve => setTimeout(resolve, scanType === 'quick' ? 3000 : 5000));

      const mockResults = {
        url: url.startsWith('http') ? url : 'https://' + url,
        timestamp: new Date().toISOString(),
        scanType: scanType,
        overallScore: scanType === 'quick' ? 75 : 82,
        status: 'completed',
        findings: {
          critical: scanType === 'quick' ? 1 : 2,
          high: scanType === 'quick' ? 3 : 5,
          medium: scanType === 'quick' ? 2 : 4,
          low: scanType === 'quick' ? 1 : 3
        },
        tests: [
          {
            name: 'SSL/TLS Configuration',
            status: 'passed',
            severity: 'low',
            description: 'SSL certificate is valid and properly configured',
            details: 'Certificate expires in 89 days, TLS 1.2 and 1.3 supported'
          },
          {
            name: 'HTTP Security Headers',
            status: 'warning',
            severity: 'medium',
            description: 'Some security headers are missing',
            details: 'Missing X-Frame-Options, X-Content-Type-Options headers'
          },
          {
            name: 'SQL Injection Vulnerability',
            status: 'failed',
            severity: 'high',
            description: 'Potential SQL injection vulnerability detected',
            details: 'Input validation appears weak on login form'
          },
          {
            name: 'XSS Protection',
            status: 'passed',
            severity: 'low',
            description: 'XSS protection is properly implemented',
            details: 'Content Security Policy is configured'
          },
          {
            name: 'Directory Traversal',
            status: 'passed',
            severity: 'low',
            description: 'No directory traversal vulnerabilities found',
            details: 'Proper path validation implemented'
          },
          {
            name: 'Open Ports',
            status: 'warning',
            severity: 'medium',
            description: 'Some unnecessary ports are open',
            details: 'Ports 22, 23, 3389 are accessible'
          }
        ],
        recommendations: [
          'Implement missing security headers (X-Frame-Options, X-Content-Type-Options)',
          'Fix SQL injection vulnerability in login form',
          'Close unnecessary ports (22, 23, 3389)',
          'Enable HTTP Strict Transport Security (HSTS)',
          'Implement rate limiting on login attempts'
        ],
        headers: {
          'X-Frame-Options': 'Missing',
          'X-Content-Type-Options': 'Missing',
          'X-XSS-Protection': '1; mode=block',
          'Strict-Transport-Security': 'Missing',
          'Content-Security-Policy': 'default-src \'self\'',
          'Referrer-Policy': 'strict-origin-when-cross-origin'
        }
      };

      setResults(mockResults);
      toast.success('Security scan completed!');
    } catch (error) {
      toast.error('Scan failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'passed': return <FiCheckCircle size={20} className="text-green-600" />;
      case 'failed': return <FiXCircle size={20} className="text-red-600" />;
      case 'warning': return <FiAlertTriangle size={20} className="text-yellow-600" />;
      default: return <FiInfo size={20} className="text-blue-600" />;
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="security-scanner-page"
    >
      {/* Header Section */}
      <div className="cyber-header">
        <div className="header-content">
          <div className="header-text">
            <h1>Security Scanner</h1>
            <p>Comprehensive website security testing and vulnerability assessment</p>
          </div>
          <div className="header-icon">
            <FiTarget size={48} />
          </div>
        </div>
      </div>

      {/* Scan Type Selection */}
      <div className="scan-types-section">
        <h2>Select Scan Type</h2>
        <div className="scan-types-grid">
          {scanTypes.map(type => (
            <div
              key={type.id}
              className={`scan-type-card ${scanType === type.id ? 'active' : ''}`}
              onClick={() => setScanType(type.id)}
            >
              <div className="scan-type-header">
                <h3>{type.label}</h3>
                <span className="scan-duration">{type.duration}</span>
              </div>
              <p>{type.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Search Section */}
      <div className="search-section">
        <div className="search-container">
          <div className="search-input-wrapper">
            <FiSearch className="search-icon" />
            <input
              type="text"
              placeholder="Enter website URL to scan (e.g., example.com)"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && performSecurityScan()}
              disabled={loading}
              className="search-input"
            />
            <button
              className="search-button"
              onClick={performSecurityScan}
              disabled={loading || !url}
            >
              {loading ? 'Scanning...' : 'Start Security Scan'}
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
          <h2>Security Scan Results</h2>
          
          {/* Overall Score */}
          <div className="score-section">
            <div className="score-card">
              <h3>Security Score</h3>
              <div className={`score-value ${getScoreColor(results.overallScore)}`}>
                {results.overallScore}/100
              </div>
              <div className="score-bar">
                <div 
                  className="score-fill" 
                  style={{ width: `${results.overallScore}%` }}
                ></div>
              </div>
            </div>
            
            <div className="findings-summary">
              <h4>Findings Summary</h4>
              <div className="findings-grid">
                <div className="finding-item critical">
                  <span className="finding-count">{results.findings.critical}</span>
                  <span className="finding-label">Critical</span>
                </div>
                <div className="finding-item high">
                  <span className="finding-count">{results.findings.high}</span>
                  <span className="finding-label">High</span>
                </div>
                <div className="finding-item medium">
                  <span className="finding-count">{results.findings.medium}</span>
                  <span className="finding-label">Medium</span>
                </div>
                <div className="finding-item low">
                  <span className="finding-count">{results.findings.low}</span>
                  <span className="finding-label">Low</span>
                </div>
              </div>
            </div>
          </div>

          {/* Test Results */}
          <div className="tests-section">
            <h3>Security Tests</h3>
            <div className="tests-list">
              {results.tests.map((test, index) => (
                <div key={index} className="test-item">
                  <div className="test-header">
                    <div className="test-status">
                      {getStatusIcon(test.status)}
                    </div>
                    <div className="test-info">
                      <h4>{test.name}</h4>
                      <span className={`severity-badge ${getSeverityColor(test.severity)}`}>
                        {test.severity.toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <div className="test-description">
                    <p>{test.description}</p>
                    <small>{test.details}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Security Headers */}
          <div className="headers-section">
            <h3>Security Headers Analysis</h3>
            <div className="headers-grid">
              {Object.entries(results.headers).map(([header, value]) => (
                <div key={header} className="header-item">
                  <div className="header-name">{header}</div>
                  <div className={`header-value ${value === 'Missing' ? 'missing' : 'present'}`}>
                    {value === 'Missing' ? '❌ Missing' : '✅ Present'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div className="recommendations-section">
            <h3>Security Recommendations</h3>
            <div className="recommendations-list">
              {results.recommendations.map((rec, index) => (
                <div key={index} className="recommendation-item">
                  <FiShield size={16} />
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default SecurityScanner; 