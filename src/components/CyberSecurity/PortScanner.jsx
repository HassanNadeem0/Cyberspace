import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiDatabase, FiSearch, FiActivity, FiLock, FiUnlock, FiClock } from 'react-icons/fi';
import toast from 'react-hot-toast';

const PortScanner = ({ user }) => {
  const [target, setTarget] = useState('');
  const [portRange, setPortRange] = useState('common');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  const portRanges = [
    { id: 'common', label: 'Common Ports', description: 'Most common ports (1-1024)', count: 1024 },
    { id: 'well-known', label: 'Well-Known Ports', description: 'Well-known services (1-1024)', count: 1024 },
    { id: 'registered', label: 'Registered Ports', description: 'Registered services (1025-49151)', count: 48127 },
    { id: 'custom', label: 'Custom Range', description: 'Specify custom port range', count: 'Custom' }
  ];

  const commonPorts = [
    { port: 21, service: 'FTP', status: 'closed', description: 'File Transfer Protocol' },
    { port: 22, service: 'SSH', status: 'open', description: 'Secure Shell' },
    { port: 23, service: 'Telnet', status: 'closed', description: 'Telnet' },
    { port: 25, service: 'SMTP', status: 'closed', description: 'Simple Mail Transfer Protocol' },
    { port: 53, service: 'DNS', status: 'open', description: 'Domain Name System' },
    { port: 80, service: 'HTTP', status: 'open', description: 'Hypertext Transfer Protocol' },
    { port: 110, service: 'POP3', status: 'closed', description: 'Post Office Protocol' },
    { port: 143, service: 'IMAP', status: 'closed', description: 'Internet Message Access Protocol' },
    { port: 443, service: 'HTTPS', status: 'open', description: 'HTTP Secure' },
    { port: 993, service: 'IMAPS', status: 'closed', description: 'IMAP over SSL' },
    { port: 995, service: 'POP3S', status: 'closed', description: 'POP3 over SSL' },
    { port: 3306, service: 'MySQL', status: 'closed', description: 'MySQL Database' },
    { port: 3389, service: 'RDP', status: 'closed', description: 'Remote Desktop Protocol' },
    { port: 5432, service: 'PostgreSQL', status: 'closed', description: 'PostgreSQL Database' },
    { port: 8080, service: 'HTTP-Proxy', status: 'open', description: 'HTTP Proxy' },
    { port: 8443, service: 'HTTPS-Alt', status: 'closed', description: 'HTTPS Alternative' }
  ];

  const scanPorts = async () => {
    if (!target) {
      toast.error('Please enter a target IP or domain');
      return;
    }

    setLoading(true);
    setResults(null);

    try {
      // Simulate port scanning
      const scanTime = portRange === 'common' ? 2000 : 5000;
      await new Promise(resolve => setTimeout(resolve, scanTime));

      const mockResults = {
        target: target,
        timestamp: new Date().toISOString(),
        scanType: portRange,
        duration: scanTime / 1000,
        totalPorts: portRange === 'common' ? 16 : 1024,
        openPorts: commonPorts.filter(p => p.status === 'open').length,
        closedPorts: commonPorts.filter(p => p.status === 'closed').length,
        filteredPorts: 0,
        ports: portRange === 'common' ? commonPorts : generateRandomPorts(),
        summary: {
          openServices: ['SSH', 'DNS', 'HTTP', 'HTTPS', 'HTTP-Proxy'],
          potentialVulnerabilities: [
            'SSH service accessible from internet',
            'HTTP service running on non-standard port 8080'
          ],
          recommendations: [
            'Consider restricting SSH access to specific IPs',
            'Use HTTPS instead of HTTP on port 8080',
            'Regular port scanning recommended'
          ]
        }
      };

      setResults(mockResults);
      toast.success('Port scan completed!');
    } catch (error) {
      toast.error('Scan failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const generateRandomPorts = () => {
    const ports = [];
    for (let i = 1; i <= 50; i++) {
      const port = Math.floor(Math.random() * 65535) + 1;
      const status = Math.random() > 0.8 ? 'open' : 'closed';
      ports.push({
        port,
        service: getServiceName(port),
        status,
        description: getServiceDescription(port)
      });
    }
    return ports.sort((a, b) => a.port - b.port);
  };

  const getServiceName = (port) => {
    const services = {
      21: 'FTP', 22: 'SSH', 23: 'Telnet', 25: 'SMTP', 53: 'DNS',
      80: 'HTTP', 110: 'POP3', 143: 'IMAP', 443: 'HTTPS',
      993: 'IMAPS', 995: 'POP3S', 3306: 'MySQL', 3389: 'RDP',
      5432: 'PostgreSQL', 8080: 'HTTP-Proxy', 8443: 'HTTPS-Alt'
    };
    return services[port] || 'Unknown';
  };

  const getServiceDescription = (port) => {
    const descriptions = {
      21: 'File Transfer Protocol',
      22: 'Secure Shell',
      23: 'Telnet',
      25: 'Simple Mail Transfer Protocol',
      53: 'Domain Name System',
      80: 'Hypertext Transfer Protocol',
      110: 'Post Office Protocol',
      143: 'Internet Message Access Protocol',
      443: 'HTTP Secure',
      993: 'IMAP over SSL',
      995: 'POP3 over SSL',
      3306: 'MySQL Database',
      3389: 'Remote Desktop Protocol',
      5432: 'PostgreSQL Database',
      8080: 'HTTP Proxy',
      8443: 'HTTPS Alternative'
    };
    return descriptions[port] || 'Unknown service';
  };

  const getStatusIcon = (status) => {
    return status === 'open' ? 
      <FiUnlock size={16} className="text-green-600" /> : 
      <FiLock size={16} className="text-gray-400" />;
  };

  const getStatusColor = (status) => {
    return status === 'open' ? 'text-green-600 bg-green-100' : 'text-gray-600 bg-gray-100';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="port-scanner-page"
    >
      {/* Header Section */}
      <div className="cyber-header">
        <div className="header-content">
          <div className="header-text">
            <h1>Port Scanner</h1>
            <p>Network port analysis and service discovery</p>
          </div>
          <div className="header-icon">
            <FiDatabase size={48} />
          </div>
        </div>
      </div>

      {/* Port Range Selection */}
      <div className="port-ranges-section">
        <h2>Select Port Range</h2>
        <div className="port-ranges-grid">
          {portRanges.map(range => (
            <div
              key={range.id}
              className={`port-range-card ${portRange === range.id ? 'active' : ''}`}
              onClick={() => setPortRange(range.id)}
            >
              <div className="port-range-header">
                <h3>{range.label}</h3>
                <span className="port-count">{range.count}</span>
              </div>
              <p>{range.description}</p>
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
              placeholder="Enter IP address or domain to scan (e.g., 192.168.1.1)"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && scanPorts()}
              disabled={loading}
              className="search-input"
            />
            <button
              className="search-button"
              onClick={scanPorts}
              disabled={loading || !target}
            >
              {loading ? 'Scanning Ports...' : 'Start Port Scan'}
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
          <h2>Port Scan Results</h2>
          
          {/* Scan Summary */}
          <div className="scan-summary">
            <div className="summary-grid">
              <div className="summary-card">
                <h3>Total Ports</h3>
                <div className="summary-value">{results.totalPorts}</div>
              </div>
              <div className="summary-card open">
                <h3>Open Ports</h3>
                <div className="summary-value">{results.openPorts}</div>
              </div>
              <div className="summary-card closed">
                <h3>Closed Ports</h3>
                <div className="summary-value">{results.closedPorts}</div>
              </div>
              <div className="summary-card">
                <h3>Scan Duration</h3>
                <div className="summary-value">{results.duration}s</div>
              </div>
            </div>
          </div>

          {/* Port Results */}
          <div className="ports-section">
            <h3>Port Analysis</h3>
            <div className="ports-table">
              <table>
                <thead>
                  <tr>
                    <th>Port</th>
                    <th>Service</th>
                    <th>Status</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {results.ports.map((port, index) => (
                    <tr key={index} className={port.status === 'open' ? 'open-port' : ''}>
                      <td>
                        <strong>{port.port}</strong>
                      </td>
                      <td>{port.service}</td>
                      <td>
                        <span className={`status-badge ${getStatusColor(port.status)}`}>
                          {getStatusIcon(port.status)}
                          {port.status.toUpperCase()}
                        </span>
                      </td>
                      <td>{port.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Open Services */}
          <div className="services-section">
            <h3>Open Services</h3>
            <div className="services-list">
              {results.summary.openServices.map((service, index) => (
                <div key={index} className="service-item">
                  <FiActivity size={16} />
                  <span>{service}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Security Analysis */}
          <div className="security-analysis">
            <h3>Security Analysis</h3>
            <div className="analysis-content">
              <div className="vulnerabilities">
                <h4>Potential Vulnerabilities</h4>
                <ul>
                  {results.summary.potentialVulnerabilities.map((vuln, index) => (
                    <li key={index}>{vuln}</li>
                  ))}
                </ul>
              </div>
              
              <div className="recommendations">
                <h4>Recommendations</h4>
                <ul>
                  {results.summary.recommendations.map((rec, index) => (
                    <li key={index}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default PortScanner; 