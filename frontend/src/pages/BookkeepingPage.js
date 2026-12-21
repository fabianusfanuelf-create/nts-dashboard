import React, { useState, useEffect } from 'react';
import '../styles/BookkeepingPage.css';

export default function BookkeepingPage() {
  const [activeTab, setActiveTab] = useState('invoices');
  const [invoices, setInvoices] = useState([]);
  const [bankStatements, setBankStatements] = useState([]);
  const [complianceDocs, setComplianceDocs] = useState([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadType, setUploadType] = useState('invoice');

  const demoInvoices = [
    {
      id: 1,
      vendor: 'Johannesburg Tech Hub',
      amount: '$5,000',
      date: '2024-11-15',
      description: 'Cloud Infrastructure Setup - Phase 1',
      status: 'Processed',
      uploadedDate: '2024-11-16'
    },
    {
      id: 2,
      vendor: 'Cape Digital Solutions',
      amount: '$3,200',
      date: '2024-11-10',
      description: 'Website Redesign - Design Phase',
      status: 'Processed',
      uploadedDate: '2024-11-11'
    },
    {
      id: 3,
      vendor: 'New York Tech Corporation',
      amount: '$8,500',
      date: '2024-11-20',
      description: 'ERP System Implementation - Initial Setup',
      status: 'Pending Review',
      uploadedDate: '2024-11-20'
    }
  ];

  const demoBankStatements = [
    {
      id: 1,
      month: 'October 2024',
      bank: 'First National Bank Namibia',
      statement: 'October_2024_Statement.pdf',
      uploadedDate: '2024-11-01',
      status: 'Submitted',
      balance: '$125,430.50'
    },
    {
      id: 2,
      month: 'November 2024',
      bank: 'First National Bank Namibia',
      statement: 'November_2024_Statement.pdf',
      uploadedDate: '2024-11-20',
      status: 'Pending Submission',
      balance: '$134,820.75'
    }
  ];

  const demoComplianceDocs = [
    { id: 1, name: 'Business License', type: 'Registration', issueDate: '2022-03-15', expiryDate: '2025-03-15', status: 'Valid', daysUntilExpiry: 135, document: 'Business_License_2024.pdf' },
    { id: 2, name: 'Tax Clearance Certificate', type: 'Tax', issueDate: '2023-11-20', expiryDate: '2024-11-20', status: 'Expired', daysUntilExpiry: 0, document: 'Tax_Clearance_2023.pdf' },
    { id: 3, name: 'Company Registration', type: 'Corporate', issueDate: '2020-06-01', expiryDate: '2025-02-01', status: 'Expiring Soon', daysUntilExpiry: 92, document: 'Company_Registration_2024.pdf' },
    { id: 4, name: 'VAT Registration', type: 'Tax', issueDate: '2022-01-10', expiryDate: '2027-01-10', status: 'Valid', daysUntilExpiry: 1137, document: 'VAT_Registration_2024.pdf' },
    { id: 5, name: 'Insurance Certificate', type: 'Insurance', issueDate: '2024-01-15', expiryDate: '2025-01-15', status: 'Expiring Soon', daysUntilExpiry: 74, document: 'Insurance_Certificate_2024.pdf' },
    { id: 6, name: 'Import License', type: 'Trade', issueDate: '2023-05-20', expiryDate: '2025-05-20', status: 'Valid', daysUntilExpiry: 200, document: 'Import_License_2024.pdf' }
  ];

  useEffect(() => {
    setInvoices(demoInvoices);
    setBankStatements(demoBankStatements);
    setComplianceDocs(demoComplianceDocs);
  }, []);

  const handleFileUpload = (e) => {
    const files = e.target.files;
    if (files.length > 0) {
      alert(`✅ Successfully uploaded ${files.length} ${uploadType}(s)!\n\nNotification sent to your bookkeeping company.`);
      setShowUploadModal(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    const map = { 'Valid': 'status-valid', 'Expired': 'status-expired', 'Expiring Soon': 'status-expiring', 'Processed': 'status-processed', 'Pending Review': 'status-pending', 'Pending Submission': 'status-pending', 'Submitted': 'status-submitted' };
    return `status-badge ${map[status] || ''}`;
  };

  const getDocumentTypeColor = (type) => {
    const colors = { 'Registration': '#0066cc', 'Tax': '#ff9800', 'Corporate': '#673ab7', 'Insurance': '#4caf50', 'Trade': '#e91e63' };
    return colors[type] || '#999';
  };

  return (
    <div className="bookkeeping-page">
      <div className="page-header">
        <h1>💰 Bookkeeping & Accounting</h1>
        <p>Manage invoices, bank statements, and compliance documents</p>
      </div>

      <div className="notifications-section">
        <div className="notification-card notification-upload">
          <div className="notification-icon">📋</div>
          <div className="notification-content">
            <h3>Weekly Invoice Upload Reminder</h3>
            <p>Upload all invoices from this week by Friday EOD</p>
            <span className="notification-time">Next: Friday, Nov 24, 2024</span>
          </div>
        </div>

        <div className="notification-card notification-submission">
          <div className="notification-icon">📤</div>
          <div className="notification-content">
            <h3>Monthly Submission Due</h3>
            <p>Send November invoices and bank statements to bookkeeping company</p>
            <span className="notification-time">Due: Last day of month</span>
          </div>
        </div>

        <div className="notification-card notification-compliance">
          <div className="notification-icon">⚠️</div>
          <div className="notification-content">
            <h3>Compliance Alert</h3>
            <p>2 documents expiring within 60 days - Review needed</p>
            <span className="notification-time">Action required soon</span>
          </div>
        </div>
      </div>

      <div className="tabs-container">
        <div className="tabs">
          <button className={`tab-button ${activeTab === 'invoices' ? 'active' : ''}`} onClick={() => setActiveTab('invoices')}>📄 Invoices</button>
          <button className={`tab-button ${activeTab === 'statements' ? 'active' : ''}`} onClick={() => setActiveTab('statements')}>🏦 Bank Statements</button>
          <button className={`tab-button ${activeTab === 'compliance' ? 'active' : ''}`} onClick={() => setActiveTab('compliance')}>✅ Compliance Docs</button>
        </div>
      </div>

      {activeTab === 'invoices' && (
        <div className="tab-content">
          <div className="section-header">
            <h2>Invoice Management</h2>
            <button className="btn-upload" onClick={() => { setUploadType('invoice'); setShowUploadModal(true); }}>➕ Upload Invoice</button>
          </div>

          <div className="invoices-table">
            <div className="table-header">
              <div className="col-vendor">Vendor</div>
              <div className="col-description">Description</div>
              <div className="col-amount">Amount</div>
              <div className="col-date">Invoice Date</div>
              <div className="col-status">Status</div>
              <div className="col-actions">Actions</div>
            </div>
            {invoices.map((invoice) => (
              <div key={invoice.id} className="table-row">
                <div className="col-vendor">{invoice.vendor}</div>
                <div className="col-description">{invoice.description}</div>
                <div className="col-amount">{invoice.amount}</div>
                <div className="col-date">{invoice.date}</div>
                <div className="col-status"><span className={getStatusBadgeClass(invoice.status)}>{invoice.status}</span></div>
                <div className="col-actions"><button className="btn-action">📥 Download</button><button className="btn-action">✏️ Edit</button></div>
              </div>
            ))}
          </div>

          <div className="summary-box">
            <div className="summary-item"><span>Total Invoices:</span><strong>{invoices.length}</strong></div>
            <div className="summary-item"><span>Total Amount:</span><strong>$16,700</strong></div>
            <div className="summary-item"><span>Pending Review:</span><strong>1</strong></div>
          </div>
        </div>
      )}

      {activeTab === 'statements' && (
        <div className="tab-content">
          <div className="section-header">
            <h2>Bank Statements</h2>
            <button className="btn-upload" onClick={() => { setUploadType('bank statement'); setShowUploadModal(true); }}>➕ Upload Statement</button>
          </div>

          <div className="statements-grid">
            {bankStatements.map((statement) => (
              <div key={statement.id} className="statement-card">
                <div className="statement-header">
                  <h3>🏦 {statement.month}</h3>
                  <span className={getStatusBadgeClass(statement.status)}>{statement.status}</span>
                </div>
                <div className="statement-details">
                  <p><strong>Bank:</strong> {statement.bank}</p>
                  <p><strong>Balance:</strong> {statement.balance}</p>
                  <p><strong>Uploaded:</strong> {statement.uploadedDate}</p>
                  <p><strong>File:</strong> {statement.statement}</p>
                </div>
                <div className="statement-actions">
                  <button className="btn-statement-action">📥 Download</button>
                  <button className="btn-statement-action">📧 Email to Accountant</button>
                  <button className="btn-statement-action">🗑️ Delete</button>
                </div>
              </div>
            ))}
          </div>

          <div className="summary-box">
            <div className="summary-item"><span>Total Statements:</span><strong>{bankStatements.length}</strong></div>
            <div className="summary-item"><span>Current Balance:</span><strong>$134,820.75</strong></div>
            <div className="summary-item"><span>Pending Submission:</span><strong>1</strong></div>
          </div>
        </div>
      )}

      {activeTab === 'compliance' && (
        <div className="tab-content">
          <div className="section-header">
            <h2>Compliance Documents</h2>
            <button className="btn-upload" onClick={() => { setUploadType('compliance document'); setShowUploadModal(true); }}>➕ Add Document</button>
          </div>

          <div className="compliance-filters">
            <button className="filter-btn active">All ({complianceDocs.length})</button>
            <button className="filter-btn">Valid</button>
            <button className="filter-btn">Expiring Soon</button>
            <button className="filter-btn">Expired</button>
          </div>

          <div className="compliance-grid">
            {complianceDocs.map((doc) => (
              <div key={doc.id} className="compliance-card">
                <div className="compliance-header">
                  <div>
                    <h3>{doc.name}</h3>
                    <p className="doc-type" style={{ color: getDocumentTypeColor(doc.type) }}>{doc.type}</p>
                  </div>
                  <span className={getStatusBadgeClass(doc.status)}>{doc.status}</span>
                </div>
                <div className="compliance-details">
                  <div className="detail-item"><span>Issue Date:</span><strong>{doc.issueDate}</strong></div>
                  <div className="detail-item"><span>Expiry Date:</span><strong>{doc.expiryDate}</strong></div>
                  {doc.daysUntilExpiry > 0 && <div className="detail-item"><span>Days Remaining:</span><strong className={doc.daysUntilExpiry <= 30 ? 'days-critical' : doc.daysUntilExpiry <= 60 ? 'days-warning' : 'days-ok'}>{doc.daysUntilExpiry} days</strong></div>}
                </div>
                <div className="compliance-progress">
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${Math.min((new Date(doc.expiryDate) - new Date()) / (new Date(doc.issueDate) - new Date(doc.expiryDate)) * 100, 100)}%`, backgroundColor: doc.status === 'Expired' ? '#d32f2f' : doc.status === 'Expiring Soon' ? '#f57c00' : '#4caf50' }}></div>
                  </div>
                </div>
                <div className="compliance-actions">
                  <button className="btn-compliance-action">📥 Download</button>
                  <button className="btn-compliance-action">📝 Edit</button>
                  <button className="btn-compliance-action">🔔 Renew</button>
                </div>
              </div>
            ))}
          </div>

          <div className="compliance-summary">
            <div className="summary-item"><span>📊 Total Documents:</span><strong>{complianceDocs.length}</strong></div>
            <div className="summary-item"><span>✅ Valid:</span><strong>{complianceDocs.filter(d => d.status === 'Valid').length}</strong></div>
            <div className="summary-item"><span>⚠️ Expiring Soon:</span><strong className="warning">{complianceDocs.filter(d => d.status === 'Expiring Soon').length}</strong></div>
            <div className="summary-item"><span>❌ Expired:</span><strong className="critical">{complianceDocs.filter(d => d.status === 'Expired').length}</strong></div>
          </div>
        </div>
      )}

      {showUploadModal && (
        <div className="modal-overlay" onClick={() => setShowUploadModal(false)}>
          <div className="upload-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>📤 Upload {uploadType.charAt(0).toUpperCase() + uploadType.slice(1)}</h2>
              <button className="btn-close" onClick={() => setShowUploadModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="upload-area">
                <input type="file" multiple onChange={handleFileUpload} accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.png" id="file-input" />
                <label htmlFor="file-input" className="upload-label">
                  <div className="upload-icon">📁</div>
                  <p>Drag and drop files here or click to browse</p>
                  <span>Supported formats: PDF, DOC, XLS, JPG, PNG</span>
                </label>
              </div>
              <div className="upload-info">
                <p>✅ File will be automatically forwarded to your bookkeeping company</p>
                <p>✅ Notification will be sent upon upload</p>
                <p>✅ Files are securely stored for compliance</p>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setShowUploadModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
