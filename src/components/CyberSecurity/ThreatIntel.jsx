import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiTarget, FiSearch, FiAlertTriangle, FiShield, FiActivity, FiGlobe, FiDatabase } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ThreatIntel = ({ user }) => {
  const [query, setQuery] = useState('');
  const [queryType, setQueryType] = useState('ip');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  const queryTypes = [
    { id: 'ip', label: 'IP Address', description: 'Check IP reputation and threats' },
    { id: 'domain', label: 'Domain', description: 'Analyze domain security' },
    { id: 'hash', label: 'File Hash', description: 'Check file hash against threat databases' },
    { id: 'url', label: 'URL', description: 'Analyze URL for malicious content' }
  ];

  const performThreatAnalysis = async () => {
    if (!query) {
      toast.error('Please enter a query to analyze');
      return;
    }

    setLoading(true);
    setResults(null);

    try {
      // Simulate threat intelligence lookup
      await new Promise(resolve => setTimeout(resolve, 3000));

      const mockResults = {
        query: query,
        queryType: queryType,
        timestamp: new Date().toISOString(),
        reputation: {
          score: queryType === 'ip' ? 85 : 92,
          status: queryType === 'ip' ? 'suspicious' : 'clean',
          confidence: 0.87
        },
        threatData: {
          category: queryType === 'ip' ? 'malware' : 'phishing',
          firstSeen: '2024-01-10T00:00:00.000Z',
          lastSeen: '2024-01-15T12:30:00.000Z',
          sightings: queryType === 'ip' ? 156 : 23,
          sources: queryType === 'ip' ? 12 : 5
        },
        indicators: {
          malicious: queryType === 'ip' ? true : false,
          suspicious: queryType === 'ip' ? true : false,
          benign: queryType === 'ip' ? false : true,
          unknown: false
        },
        threatReports: queryType === 'ip' ? [
          {
            source: 'AbuseIPDB',
            category: 'Malware',
            confidence: 0.95,
            description: 'IP associated with malware distribution',
            timestamp: '2024-01-15T10:30:00.000Z'
          },
          {
            source: 'VirusTotal',
            category: 'Suspicious',
            confidence: 0.78,
            description: 'Multiple security vendors flagged this IP',
            timestamp: '2024-01-14T15:45:00.000Z'
          },
          {
            source: 'AlienVault OTX',
            category: 'Malware',
            confidence: 0.82,
            description: 'IP observed in recent malware campaigns',
            timestamp: '2024-01-13T09:20:00.000Z'
          }
        ] : [
          {
            source: 'PhishTank',
            category: 'Phishing',
            confidence: 0.88,
            description: 'Domain reported for phishing activities',
            timestamp: '2024-01-15T08:15:00.000Z'
          }
        ],
        geolocation: {
          country: 'United States',
          city: 'New York',
          latitude: 40.7128,
          longitude: -74.0060,
          isp: 'Mock ISP Provider',
          asn: 'AS12345'
        },
        relatedThreats: [
          {
            type: 'malware',
            name: 'Trojan.Generic',
            family: 'Trojan',
            description: 'Generic trojan malware variant'
          },
          {
            type: 'phishing',
            name: 'Phishing.Campaign',
            family: 'Phishing',
            description: 'Phishing campaign targeting financial institutions'
          }
        ],
        recommendations: [
          'Block this IP/domain in your firewall',
          'Monitor network traffic for suspicious activity',
          'Update security signatures',
          'Conduct security awareness training',
          'Implement additional security controls'
        ],
        iocData: {
          type: queryType,
          value: query,
          tags: queryType === 'ip' ? ['malware', 'suspicious', 'blocked'] : ['phishing', 'malicious'],
          confidence: 0.87,
          firstSeen: '2024-01-10T00:00:00.000Z',
          lastSeen: '2024-01-15T12:30:00.000Z'
        }
      };

      setResults(mockResults);
      toast.success('Threat analysis completed!');
    } catch (error) {
      toast.error('Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getReputationColor = (status) => {
    switch (status) {
      case 'clean': return 'text-green-600 bg-green-100';
      case 'suspicious': return 'text-yellow-600 bg-yellow-100';
      case 'malicious': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getReputationIcon = (status) => {
    switch (status) {
      case 'clean': return <FiShield size={20} className="text-green-600" />;
      case 'suspicious': return <FiAlertTriangle size={20} className="text-yellow-600" />;
      case 'malicious': return <FiTarget size={20} className="text-red-600" />;
      default: return <FiActivity size={20} className="text-gray-600" />;
    }
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.8) return 'text-red-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-green-600';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="threat-intel-page"
    >
      {/* Header Section */}
      <div className="cyber-header">
        <div className="header-content">
          <div className="header-text">
            <h1>Threat Intelligence</h1>
            <p>Comprehensive threat analysis and cybersecurity intelligence</p>
          </div>
          <div className="header-icon">
            <FiTarget size={48} />
          </div>
        </div>
      </div>

      {/* Query Type Selection */}
      <div className="query-types-section">
        <h2>Select Query Type</h2>
        <div className="query-types-grid">
          {queryTypes.map(type => (
            <div
              key={type.id}
              className={`query-type-card ${queryType === type.id ? 'active' : ''}`}
              onClick={() => setQueryType(type.id)}
            >
              <div className="query-type-header">
                <h3>{type.label}</h3>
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
              placeholder={`Enter ${queryType} to analyze (e.g., ${queryType === 'ip' ? '192.168.1.1' : queryType === 'domain' ? 'example.com' : queryType === 'hash' ? 'a1b2c3d4...' : 'https://example.com'})`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && performThreatAnalysis()}
              disabled={loading}
              className="search-input"
            />
            <button
              className="search-button"
              onClick={performThreatAnalysis}
              disabled={loading || !query}
            >
              {loading ? 'Analyzing Threats...' : 'Analyze Threats'}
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
          <h2>Threat Analysis Results</h2>
          
          {/* Reputation Score */}
          <div className="reputation-section">
            <div className="reputation-card">
              <div className="reputation-header">
                <h3>Reputation Score</h3>
                {getReputationIcon(results.reputation.status)}
              </div>
              <div className="reputation-score">
                <span className="score-value">{results.reputation.score}/100</span>
                <span className={`reputation-status ${getReputationColor(results.reputation.status)}`}>
                  {results.reputation.status.toUpperCase()}
                </span>
              </div>
              <div className="confidence-level">
                Confidence: <span className={getConfidenceColor(results.reputation.confidence)}>
                  {(results.reputation.confidence * 100).toFixed(0)}%
                </span>
              </div>
            </div>
          </div>

          {/* Threat Indicators */}
          <div className="indicators-section">
            <h3>Threat Indicators</h3>
            <div className="indicators-grid">
              <div className={`indicator-item ${results.indicators.malicious ? 'malicious' : ''}`}>
                <span className="indicator-label">Malicious</span>
                <span className="indicator-value">{results.indicators.malicious ? 'Yes' : 'No'}</span>
              </div>
              <div className={`indicator-item ${results.indicators.suspicious ? 'suspicious' : ''}`}>
                <span className="indicator-label">Suspicious</span>
                <span className="indicator-value">{results.indicators.suspicious ? 'Yes' : 'No'}</span>
              </div>
              <div className={`indicator-item ${results.indicators.benign ? 'benign' : ''}`}>
                <span className="indicator-label">Benign</span>
                <span className="indicator-value">{results.indicators.benign ? 'Yes' : 'No'}</span>
              </div>
              <div className={`indicator-item ${results.indicators.unknown ? 'unknown' : ''}`}>
                <span className="indicator-label">Unknown</span>
                <span className="indicator-value">{results.indicators.unknown ? 'Yes' : 'No'}</span>
              </div>
            </div>
          </div>

          {/* Threat Reports */}
          <div className="reports-section">
            <h3>Threat Reports</h3>
            <div className="reports-list">
              {results.threatReports.map((report, index) => (
                <div key={index} className="report-item">
                  <div className="report-header">
                    <div className="report-source">
                      <FiDatabase size={16} />
                      <span>{report.source}</span>
                    </div>
                    <div className={`report-category ${getReputationColor(report.category.toLowerCase())}`}>
                      {report.category}
                    </div>
                  </div>
                  <div className="report-content">
                    <p>{report.description}</p>
                    <div className="report-meta">
                      <span className="confidence">
                        Confidence: <span className={getConfidenceColor(report.confidence)}>
                          {(report.confidence * 100).toFixed(0)}%
                        </span>
                      </span>
                      <span className="timestamp">
                        {new Date(report.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Threat Data */}
          <div className="threat-data-section">
            <h3>Threat Intelligence Data</h3>
            <div className="threat-data-grid">
              <div className="data-item">
                <label>Category</label>
                <p>{results.threatData.category}</p>
              </div>
              <div className="data-item">
                <label>First Seen</label>
                <p>{new Date(results.threatData.firstSeen).toLocaleDateString()}</p>
              </div>
              <div className="data-item">
                <label>Last Seen</label>
                <p>{new Date(results.threatData.lastSeen).toLocaleDateString()}</p>
              </div>
              <div className="data-item">
                <label>Sightings</label>
                <p>{results.threatData.sightings}</p>
              </div>
              <div className="data-item">
                <label>Sources</label>
                <p>{results.threatData.sources}</p>
              </div>
            </div>
          </div>

          {/* Related Threats */}
          <div className="related-threats-section">
            <h3>Related Threats</h3>
            <div className="threats-list">
              {results.relatedThreats.map((threat, index) => (
                <div key={index} className="threat-item">
                  <div className="threat-header">
                    <span className="threat-name">{threat.name}</span>
                    <span className={`threat-type ${threat.type}`}>{threat.type}</span>
                  </div>
                  <div className="threat-family">{threat.family}</div>
                  <p className="threat-description">{threat.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* IOC Data */}
          <div className="ioc-section">
            <h3>Indicator of Compromise (IOC)</h3>
            <div className="ioc-card">
              <div className="ioc-header">
                <span className="ioc-type">{results.iocData.type.toUpperCase()}</span>
                <span className="ioc-value">{results.iocData.value}</span>
              </div>
              <div className="ioc-tags">
                {results.iocData.tags.map((tag, index) => (
                  <span key={index} className="ioc-tag">{tag}</span>
                ))}
              </div>
              <div className="ioc-meta">
                <span>Confidence: {(results.iocData.confidence * 100).toFixed(0)}%</span>
                <span>First Seen: {new Date(results.iocData.firstSeen).toLocaleDateString()}</span>
                <span>Last Seen: {new Date(results.iocData.lastSeen).toLocaleDateString()}</span>
              </div>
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

export default ThreatIntel; 