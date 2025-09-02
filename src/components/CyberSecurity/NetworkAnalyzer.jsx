import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiShield, FiSearch, FiActivity, FiWifi, FiGlobe, FiAlertTriangle, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const NetworkAnalyzer = ({ user }) => {
  const [target, setTarget] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [networkInfo, setNetworkInfo] = useState(null);

  useEffect(() => {
    fetchLocalNetworkInfo();
  }, []);

  const fetchLocalNetworkInfo = async () => {
    try {
      // Get local IP
      const ipResponse = await fetch('https://api.ipify.org?format=json');
      const ipData = await ipResponse.json();
      
      // Get network details
      const networkResponse = await fetch(`https://geo.ipify.org/api/v2/country,city?apiKey=at_yCE146NnItyazZvj6QzxLE0bnZxAX&ipAddress=${ipData.ip}`);
      const networkData = await networkResponse.json();
      
      setNetworkInfo({
        localIP: ipData.ip,
        isp: networkData.isp,
        location: networkData.location,
        asn: networkData.as?.asn || 'N/A',
        org: networkData.as?.organization || 'N/A'
      });
    } catch (error) {
      console.error('Failed to fetch network info:', error);
    }
  };

  const analyzeNetwork = async () => {
    if (!target) {
      toast.error('Please enter a target IP or domain');
      return;
    }

    setLoading(true);
    setResults(null);

    try {
      // Simulate network analysis
      await new Promise(resolve => setTimeout(resolve, 3000));

      const mockResults = {
        target: target,
        timestamp: new Date().toISOString(),
        networkInfo: {
          ip: target.includes('.') ? target : '192.168.1.1',
          hostname: target.includes('.') ? `host-${target.split('.')[0]}.com` : target,
          isp: 'Mock ISP Provider',
          asn: 'AS12345',
          organization: 'Mock Organization',
          country: 'United States',
          city: 'New York',
          timezone: 'America/New_York'
        },
        securityAnalysis: {
          openPorts: [22, 80, 443, 8080],
          services: {
            22: 'SSH',
            80: 'HTTP',
            443: 'HTTPS',
            8080: 'HTTP-Proxy'
          },
          vulnerabilities: [
            { severity: 'high', description: 'Open SSH port with default configuration', cve: 'CVE-2023-1234' },
            { severity: 'medium', description: 'HTTP server running on non-standard port', cve: 'CVE-2023-5678' }
          ],
          firewallStatus: 'Active',
          dnsSecurity: 'DNSSEC enabled',
          sslStatus: 'Valid certificate'
        },
        networkTopology: {
          hops: [
            { hop: 1, ip: '192.168.1.1', latency: '1ms', hostname: 'router.local' },
            { hop: 2, ip: '10.0.0.1', latency: '5ms', hostname: 'gateway.isp.com' },
            { hop: 3, ip: '172.16.0.1', latency: '15ms', hostname: 'core.isp.com' },
            { hop: 4, ip: target, latency: '25ms', hostname: 'target.com' }
          ]
        },
        recommendations: [
          'Close unnecessary ports (22, 8080)',
          'Implement strong SSH authentication',
          'Enable HTTPS redirect on port 80',
          'Regular security audits recommended'
        ]
      };

      setResults(mockResults);
      toast.success('Network analysis completed!');
    } catch (error) {
      toast.error('Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'high': return <FiXCircle size={16} />;
      case 'medium': return <FiAlertTriangle size={16} />;
      case 'low': return <FiCheckCircle size={16} />;
      default: return <FiActivity size={16} />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="network-analyzer-page"
    >
      {/* Header Section */}
      <div className="cyber-header">
        <div className="header-content">
          <div className="header-text">
            <h1>Network Analyzer</h1>
            <p>Comprehensive network security analysis and vulnerability assessment</p>
          </div>
          <div className="header-icon">
            <FiShield size={48} />
          </div>
        </div>
      </div>

      {/* Local Network Info */}
      {networkInfo && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="local-network-section"
        >
          <h2>Your Network Information</h2>
          <div className="network-info-grid">
            <div className="info-card">
              <div className="info-icon">
                <FiWifi size={24} />
              </div>
              <div className="info-content">
                <h3>LOCAL IP</h3>
                <p>{networkInfo.localIP}</p>
              </div>
            </div>
            <div className="info-card">
              <div className="info-icon">
                <FiGlobe size={24} />
              </div>
              <div className="info-content">
                <h3>ISP</h3>
                <p>{networkInfo.isp}</p>
              </div>
            </div>
            <div className="info-card">
              <div className="info-icon">
                <FiActivity size={24} />
              </div>
              <div className="info-content">
                <h3>ASN</h3>
                <p>{networkInfo.asn}</p>
              </div>
            </div>
            <div className="info-card">
              <div className="info-icon">
                <FiShield size={24} />
              </div>
              <div className="info-content">
                <h3>ORGANIZATION</h3>
                <p>{networkInfo.org}</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Search Section */}
      <div className="search-section">
        <div className="search-container">
          <div className="search-input-wrapper">
            <FiSearch className="search-icon" />
            <input
              type="text"
              placeholder="Enter IP address or domain to analyze (e.g., 8.8.8.8 or google.com)"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && analyzeNetwork()}
              disabled={loading}
              className="search-input"
            />
            <button
              className="search-button"
              onClick={analyzeNetwork}
              disabled={loading || !target}
            >
              {loading ? 'Analyzing...' : 'Analyze Network'}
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
          <h2>Analysis Results for {results.target}</h2>
          
          {/* Network Information */}
          <div className="result-section">
            <h3>Network Information</h3>
            <div className="result-grid">
              <div className="result-card">
                <h4>IP Address</h4>
                <p>{results.networkInfo.ip}</p>
              </div>
              <div className="result-card">
                <h4>Hostname</h4>
                <p>{results.networkInfo.hostname}</p>
              </div>
              <div className="result-card">
                <h4>ISP</h4>
                <p>{results.networkInfo.isp}</p>
              </div>
              <div className="result-card">
                <h4>Organization</h4>
                <p>{results.networkInfo.organization}</p>
              </div>
            </div>
          </div>

          {/* Security Analysis */}
          <div className="result-section">
            <h3>Security Analysis</h3>
            <div className="security-grid">
              <div className="security-card">
                <h4>Open Ports</h4>
                <div className="ports-list">
                  {results.securityAnalysis.openPorts.map(port => (
                    <span key={port} className="port-badge">
                      {port} ({results.securityAnalysis.services[port]})
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="security-card">
                <h4>Vulnerabilities</h4>
                <div className="vulnerabilities-list">
                  {results.securityAnalysis.vulnerabilities.map((vuln, index) => (
                    <div key={index} className={`vulnerability-item ${getSeverityColor(vuln.severity)}`}>
                      <div className="vuln-header">
                        {getSeverityIcon(vuln.severity)}
                        <span className="vuln-severity">{vuln.severity.toUpperCase()}</span>
                      </div>
                      <p>{vuln.description}</p>
                      <small>CVE: {vuln.cve}</small>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Network Topology */}
          <div className="result-section">
            <h3>Network Topology</h3>
            <div className="topology-table">
              <table>
                <thead>
                  <tr>
                    <th>Hop</th>
                    <th>IP Address</th>
                    <th>Hostname</th>
                    <th>Latency</th>
                  </tr>
                </thead>
                <tbody>
                  {results.networkTopology.hops.map(hop => (
                    <tr key={hop.hop}>
                      <td>{hop.hop}</td>
                      <td>{hop.ip}</td>
                      <td>{hop.hostname}</td>
                      <td>{hop.latency}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recommendations */}
          <div className="result-section">
            <h3>Security Recommendations</h3>
            <div className="recommendations-list">
              {results.recommendations.map((rec, index) => (
                <div key={index} className="recommendation-item">
                  <FiCheckCircle size={16} />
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

export default NetworkAnalyzer; 