import React, { useState, useEffect } from 'react';
import '../styles/DocumentCompliancePage.css';

export default function DocumentCompliancePage() {
  const [documents, setDocuments] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('all');

  const demoDocuments = [
    { id: 1, name: 'Business License', category: 'Registration', issueDate: '2022-03-15', expiryDate: '2025-03-15', status: 'Valid', daysUntilExpiry: 135 },
    { id: 2, name: 'Tax Clearance Certificate', category: 'Tax', issueDate: '2023-11-20', expiryDate: '2024-11-20', status: 'Expired', daysUntilExpiry: 0 },
    { id: 3, name: 'Company Registration', category: 'Corporate', issueDate: '2020-06-01', expiryDate: '2025-02-01', status: 'Expiring Soon (60 days)', daysUntilExpiry: 92 },
    { id: 4, name: 'VAT Registration', category: 'Tax', issueDate: '2022-01-10', expiryDate: '2027-01-10', status: 'Valid', daysUntilExpiry: 1137 },
    { id: 5, name: 'Insurance Certificate', category: 'Insurance', issueDate: '2024-01-15', expiryDate: '2025-01-15', status: 'Expiring Soon (30 days)', daysUntilExpiry: 74 },
    { id: 6, name: 'Import License', category: 'Trade', issueDate: '2023-05-20', expiryDate: '2025-05-20', status: 'Valid', daysUntilExpiry: 200 },
    { id: 7, name: 'Quality Assurance Certificate', category: 'Certification', issueDate: '2021-08-10', expiryDate: '2024-12-10', status: 'Expiring Soon (30 days)', daysUntilExpiry: 39 },
    { id: 8, name: 'Export Certificate', category: 'Trade', issueDate: '2023-03-15', expiryDate: '2025-03-15', status: 'Valid', daysUntilExpiry: 135 }
  ];

  useEffect(() => {
    setDocuments(demoDocuments);
  }, []);

  const getStatusColor = (status) => {
    if (status === 'Expired') return '#d32f2f';
    if (status.includes('Expiring Soon')) return '#ff9800';
    return '#4caf50';
  };

  const getStatusIcon = (status) => {
    if (status === 'Expired') return '❌';
    if (status.includes('Expiring Soon')) return '⚠️';
    return '✅';
  };

  const getFilteredDocuments = () => {
    if (selectedFilter === 'all') return documents;
    if (selectedFilter === 'valid') return documents.filter(d => d.status === 'Valid');
    if (selectedFilter === 'expiring') return documents.filter(d => d.status.includes('Expiring Soon'));
    if (selectedFilter === 'expired') return documents.filter(d => d.status === 'Expired');
    return documents;
  };

  const filteredDocuments = getFilteredDocuments();
  const stats = {
    total: documents.length,
    valid: documents.filter(d => d.status === 'Valid').length,
    expiringSoon: documents.filter(d => d.status.includes('Expiring Soon')).length,
    expired: documents.filter(d => d.status === 'Expired').length
  };

  return (
    <div className="compliance-page">
      <div className="page-header">
        <h1>✅ Document Compliance</h1>
        <p>Track compliance documents, expiry dates, and renewal reminders</p>
      </div>

      {/* Dashboard Stats */}
      <div className="stats-grid">
        <div className="stat-card stat-total">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <p className="stat-label">Total Documents</p>
            <p className="stat-value">{stats.total}</p>
          </div>
        </div>

        <div className="stat-card stat-valid">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <p className="stat-label">Valid & Current</p>
            <p className="stat-value">{stats.valid}</p>
          </div>
        </div>

        <div className="stat-card stat-expiring">
          <div className="stat-icon">⚠️</div>
          <div className="stat-content">
            <p className="stat-label">Expiring Soon</p>
            <p className="stat-value">{stats.expiringSoon}</p>
          </div>
        </div>

        <div className="stat-card stat-expired">
          <div className="stat-icon">❌</div>
          <div className="stat-content">
            <p className="stat-label">Expired</p>
            <p className="stat-value">{stats.expired}</p>
          </div>
        </div>
      </div>

      {/* Alert Section */}
      {stats.expired > 0 && (
        <div className="alert-section alert-critical">
          <div className="alert-icon">🔴</div>
          <div className="alert-content">
            <h3>Critical: {stats.expired} Expired Documents</h3>
            <p>Immediate action required. Please renew the following documents to remain compliant.</p>
          </div>
        </div>
      )}

      {stats.expiringSoon > 0 && (
        <div className="alert-section alert-warning">
          <div className="alert-icon">🟠</div>
          <div className="alert-content">
            <h3>Warning: {stats.expiringSoon} Documents Expiring Soon</h3>
            <p>These documents will expire within 60 days. Start renewal process now to avoid disruption.</p>
          </div>
        </div>
      )}

      {stats.expired === 0 && stats.expiringSoon === 0 && (
        <div className="alert-section alert-success">
          <div className="alert-icon">✅</div>
          <div className="alert-content">
            <h3>All Good! Compliance Status Green</h3>
            <p>All documents are valid and current. Keep checking for upcoming expirations.</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="filters-section">
        <button
          className={`filter-button ${selectedFilter === 'all' ? 'active' : ''}`}
          onClick={() => setSelectedFilter('all')}
        >
          All ({documents.length})
        </button>
        <button
          className={`filter-button ${selectedFilter === 'valid' ? 'active' : ''}`}
          onClick={() => setSelectedFilter('valid')}
        >
          Valid ({stats.valid})
        </button>
        <button
          className={`filter-button ${selectedFilter === 'expiring' ? 'active' : ''}`}
          onClick={() => setSelectedFilter('expiring')}
        >
          Expiring Soon ({stats.expiringSoon})
        </button>
        <button
          className={`filter-button ${selectedFilter === 'expired' ? 'active' : ''}`}
          onClick={() => setSelectedFilter('expired')}
        >
          Expired ({stats.expired})
        </button>
      </div>

      {/* Documents Table */}
      <div className="documents-table">
        <div className="table-header">
          <div className="col-status"></div>
          <div className="col-name">Document Name</div>
          <div className="col-category">Category</div>
          <div className="col-issueDate">Issue Date</div>
          <div className="col-expiryDate">Expiry Date</div>
          <div className="col-daysLeft">Days Left</div>
          <div className="col-status-text">Status</div>
          <div className="col-actions">Actions</div>
        </div>

        {filteredDocuments.length > 0 ? (
          filteredDocuments.map((doc) => (
            <div key={doc.id} className={`table-row row-${doc.status === 'Expired' ? 'expired' : doc.status.includes('Expiring') ? 'expiring' : 'valid'}`}>
              <div className="col-status">
                <span className="status-icon">{getStatusIcon(doc.status)}</span>
              </div>
              <div className="col-name">
                <strong>{doc.name}</strong>
              </div>
              <div className="col-category">
                <span className="category-tag">{doc.category}</span>
              </div>
              <div className="col-issueDate">{doc.issueDate}</div>
              <div className="col-expiryDate">{doc.expiryDate}</div>
              <div className="col-daysLeft">
                <span className={`days-badge ${doc.daysUntilExpiry === 0 ? 'expired' : doc.daysUntilExpiry <= 30 ? 'critical' : doc.daysUntilExpiry <= 60 ? 'warning' : 'ok'}`}>
                  {doc.daysUntilExpiry === 0 ? 'EXPIRED' : `${doc.daysUntilExpiry}d`}
                </span>
              </div>
              <div className="col-status-text">
                <span className="status-badge" style={{ color: getStatusColor(doc.status), backgroundColor: `${getStatusColor(doc.status)}15`, borderLeft: `3px solid ${getStatusColor(doc.status)}` }}>
                  {doc.status}
                </span>
              </div>
              <div className="col-actions">
                <button className="btn-action">📥 Download</button>
                <button className="btn-action">🔔 Renew</button>
              </div>
            </div>
          ))
        ) : (
          <div className="no-results">
            <p>No documents found for the selected filter.</p>
          </div>
        )}
      </div>

      {/* Renewal Timeline */}
      <div className="timeline-section">
        <h2>Renewal Timeline (Next 90 Days)</h2>
        <div className="timeline">
          {documents.filter(d => d.daysUntilExpiry > 0 && d.daysUntilExpiry <= 90).sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry).map((doc, index) => (
            <div key={doc.id} className={`timeline-item ${doc.daysUntilExpiry <= 30 ? 'critical' : doc.daysUntilExpiry <= 60 ? 'warning' : 'ok'}`}>
              <div className="timeline-marker"></div>
              <div className="timeline-content">
                <div className="timeline-header">
                  <strong>{doc.name}</strong>
                  <span className="timeline-days">{doc.daysUntilExpiry} days left</span>
                </div>
                <p>{doc.expiryDate}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Compliance Checklist */}
      <div className="checklist-section">
        <h2>Compliance Checklist</h2>
        <div className="checklist">
          <div className={`checklist-item ${stats.expired === 0 ? 'completed' : 'pending'}`}>
            <input type="checkbox" checked={stats.expired === 0} readOnly />
            <label>{stats.expired === 0 ? '✅ No expired documents' : `❌ ${stats.expired} expired document(s) need renewal`}</label>
          </div>
          <div className={`checklist-item ${stats.expiringSoon <= 2 ? 'completed' : 'pending'}`}>
            <input type="checkbox" checked={stats.expiringSoon <= 2} readOnly />
            <label>{stats.expiringSoon <= 2 ? '✅ Minimal expiring soon' : `⚠️ ${stats.expiringSoon} documents expiring within 60 days`}</label>
          </div>
          <div className={`checklist-item completed`}>
            <input type="checkbox" checked={true} readOnly />
            <label>✅ Documents organized by category</label>
          </div>
          <div className={`checklist-item completed`}>
            <input type="checkbox" checked={true} readOnly />
            <label>✅ Renewal reminders enabled</label>
          </div>
        </div>
      </div>
    </div>
  );
}
