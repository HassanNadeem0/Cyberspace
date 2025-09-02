import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiGlobe, FiSearch,  FiAlertTriangle } from 'react-icons/fi';
import { FaRegLightbulb } from 'react-icons/fa';
import { saveAs } from 'file-saver';
import toast from 'react-hot-toast';
import axios from 'axios';

const DNSLookup = () => {
  const [domain, setDomain] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  const performDNSLookup = async () => {
    if (!domain) {
      toast.error('Please enter a domain name');
      return;
    }

    setLoading(true);
    setResults(null);

    try {
      const {data} = await axios.post('http://13.59.45.194:5000/api/dns-lookup', { dns: domain });
      console.log('DNS Lookup Results:', data);
      setLoading(false);
      setResults(data);
    } catch (error) {
      console.error('Error performing DNS lookup:', error);
      toast.error('Failed to perform DNS lookup. Please try again.');   
    }

      
  };

  // Helper to convert DNS records to CSV
  const recordsToCSV = (records) => {
    const rows = [];
    // Header (add SOA fields as separate columns)
    rows.push(['Type', 'TTL', 'Priority', 'Value', 'Name', 'mname', 'rname', 'serial', 'refresh', 'retry', 'expire', 'minimum'].join(','));
    // A
    records.A.forEach(r => rows.push(['A', r.ttl, '', r.value, '', '', '', '', '', '', '', ''].join(',')));
    // AAAA
    records.AAAA.forEach(r => rows.push(['AAAA', r.ttl, '', r.value, '', '', '', '', '', '', '', ''].join(',')));
    // MX
    records.MX.forEach(r => rows.push(['MX', r.ttl, r.priority, r.value, '', '', '', '', '', '', '', ''].join(',')));
    // CNAME
    records.CNAME.forEach(r => rows.push(['CNAME', r.ttl, '', r.value, r.name, '', '', '', '', '', '', ''].join(',')));
    // NS
    records.NS.forEach(r => rows.push(['NS', r.ttl, '', r.value, '', '', '', '', '', '', '', ''].join(',')));
    // TXT
    records.TXT.forEach(r => rows.push(['TXT', r.ttl, '', r.value, '', '', '', '', '', '', '', ''].join(',')));
    // CAA
    records.CAA.forEach(r => rows.push(['CAA', r.ttl, '', r.value, '', '', '', '', '', '', '', ''].join(',')));
    // SOA
    if (records.SOA) {
      const s = records.SOA;
      rows.push([
        'SOA', '', '', '', '',
        s.mname || '',
        s.rname || '',
        s.serial || '',
        s.refresh || '',
        s.retry || '',
        s.expire || '',
        s.minimum || ''
      ].join(','));
    }
    return rows.join('\n');
  };

  // Download handler
  const handleDownloadCSV = () => {
    if (!results || !results.records) return;
    const csv = recordsToCSV(results.records);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, `${results.domain || 'dnslookup'}-records.csv`);
  };

  // Professional styles for Results Section only
  

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="dns-lookup-page"
    >
      {/* Header Section */}
      <div className="cyber-header">
        <div className="header-content">
          <div className="header-text">
            <h1>DNS Lookup</h1>
            <p>Comprehensive DNS record analysis and security assessment</p>
          </div>
          <div className="header-icon">
            <FiGlobe size={48} />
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
              placeholder="Enter domain name (e.g., google.com)"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && performDNSLookup()}
              disabled={loading}
              className="search-input"
            />
            <button
              className="search-button"
              onClick={performDNSLookup}
              disabled={loading || !domain}
            >
              {loading ? 'Looking up DNS...' : 'Perform DNS Lookup'}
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
          {/* Download Button */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
            <button className="download-csv-btn" onClick={handleDownloadCSV}>
              Download Records (CSV)
            </button>
          </div>
          <div className="results-domain-header">
            {results.domain}
          </div>

          {/* Analysis Table */}
          <div className="analysis-section">
            <table className="results-table">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Value</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Authoritative</td>
                  <td>{results.analysis.authoritative ? 'Yes' : 'No'}</td>
                </tr>
                <tr className="alt-row">
                  <td>Propagation</td>
                  <td>{results.analysis.propagation}</td>
                </tr>
                <tr>
                  <td>Recursive</td>
                  <td>{results.analysis.recursive ? 'Yes' : 'No'}</td>
                </tr>
                <tr className="alt-row">
                  <td>Response Time</td>
                  <td>{results.analysis.responseTime}</td>
                </tr>
              </tbody>
            </table>
            {/* Recommendations */}
            <h3 className="recommendations-heading"><FaRegLightbulb style={{color:'#1565c0'}}/> Recommendations</h3>
            {results.analysis.recommendations.length > 0 && (
              <div className="recommendations-badges">
                {results.analysis.recommendations.map((rec, idx) => (
                  <span key={idx} className="recommendation-badge">{rec}</span>
                ))}
              </div>
            )}
            {/* Warnings */}
            <h3 className="warnings-heading"><FiAlertTriangle style={{color:'#e65100'}}/> Warnings</h3>
            {results.analysis.warnings.length > 0 && (
              <div className="warnings-badges">
                {results.analysis.warnings.map((war, idx) => (
                  <span key={idx} className="warning-badge">{war}</span>
                ))}
              </div>
            )}
          </div>

            {/* Security Section */}
            <div className="records-section">
              <table className="results-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>TTL</th>
                    <th>Priority</th>
                    <th>Value</th>
                    <th>Name</th>
                    <th>Other</th>
                  </tr>
                </thead>
                <tbody>
                  {/* A Records */}
                  {results.records.A.map((rec, idx) => (
                    <tr key={`A-${idx}`}>
                      <td>A</td>
                      <td>{rec.ttl}</td>
                      <td></td>
                      <td>{rec.value}</td>
                      <td></td>
                      <td></td>
                    </tr>
                  ))}
                  {/* AAAA Records */}
                  {results.records.AAAA.map((rec, idx) => (
                    <tr key={`AAAA-${idx}`}>
                      <td>AAAA</td>
                      <td>{rec.ttl}</td>
                      <td></td>
                      <td>{rec.value}</td>
                      <td></td>
                      <td></td>
                    </tr>
                  ))}
                  {/* MX Records */}
                  {results.records.MX.map((rec, idx) => (
                    <tr key={`MX-${idx}`}>
                      <td>MX</td>
                      <td>{rec.ttl}</td>
                      <td>{rec.priority}</td>
                      <td>{rec.value}</td>
                      <td></td>
                      <td></td>
                    </tr>
                  ))}
                  {/* CNAME Records */}
                  {results.records.CNAME.map((rec, idx) => (
                    <tr key={`CNAME-${idx}`}>
                      <td>CNAME</td>
                      <td>{rec.ttl}</td>
                      <td></td>
                      <td>{rec.value}</td>
                      <td>{rec.name}</td>
                      <td></td>
                    </tr>
                  ))}
                  {/* NS Records */}
                  {results.records.NS.map((rec, idx) => (
                    <tr key={`NS-${idx}`}>
                      <td>NS</td>
                      <td>{rec.ttl}</td>
                      <td></td>
                      <td>{rec.value}</td>
                      <td></td>
                      <td></td>
                    </tr>
                  ))}
                  {/* TXT Records */}
                  {results.records.TXT.map((rec, idx) => (
                    <tr key={`TXT-${idx}`}>
                      <td>TXT</td>
                      <td>{rec.ttl}</td>
                      <td></td>
                      <td>{rec.value}</td>
                      <td></td>
                      <td></td>
                    </tr>
                  ))}
                  {/* CAA Records */}
                  {results.records.CAA.map((rec, idx) => (
                    <tr key={`CAA-${idx}`}>
                      <td>CAA</td>
                      <td>{rec.ttl}</td>
                      <td></td>
                      <td>{rec.value}</td>
                      <td></td>
                      <td></td>
                    </tr>
                  ))}
                  {/* SOA Record */}
                  {results.records.SOA && (
                    <tr>
                      <td>SOA</td>
                      <td></td>
                      <td></td>
                      <td colSpan={4} style={{fontSize:'0.97rem', color:'#4a5568'}}>
                        <span className="soa-label">mname:</span> <span className="soa-mname">{results.records.SOA.mname}</span>,
                        <span className="soa-label"> rname:</span> <span className="soa-rname">{results.records.SOA.rname}</span>,
                        <span className="soa-label"> serial:</span> <span className="soa-serial">{results.records.SOA.serial}</span>,
                        <span className="soa-label"> refresh:</span> <span className="soa-refresh">{results.records.SOA.refresh}</span>,
                        <span className="soa-label"> retry:</span> <span className="soa-retry">{results.records.SOA.retry}</span>,
                        <span className="soa-label"> expire:</span> <span className="soa-expire">{results.records.SOA.expire}</span>,
                        <span className="soa-label"> minimum:</span> <span className="soa-minimum">{results.records.SOA.minimum}</span>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

          {/* Security Table */}
          <div className="security-section">
            <table className="results-table">
              <thead>
                <tr>
                  <th>Security Feature</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>CAA</td>
                  <td>{results.security.caa}</td>
                </tr>
                <tr className="alt-row">
                  <td>DANE</td>
                  <td>{results.security.dane}</td>
                </tr>
                <tr>
                  <td>DKIM</td>
                  <td>{results.security.dkim}</td>
                </tr>
                <tr className="alt-row">
                  <td>DMARC</td>
                  <td>{results.security.dmarc}</td>
                </tr>
                <tr>
                  <td>DNSSEC</td>
                  <td>{results.security.dnssec}</td>
                </tr>
                <tr className="alt-row">
                  <td>SPF</td>
                  <td>{results.security.spf}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default DNSLookup;