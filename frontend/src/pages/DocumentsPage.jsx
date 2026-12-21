import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/DocumentsPage.css';

const DocumentsPage = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    fetchDocuments();
  }, [filterType]);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setDocuments(generateMockDocuments());
    } catch (error) {
      console.error('Error fetching documents:', error);
      setDocuments(generateMockDocuments());
    } finally {
      setLoading(false);
    }
  };

  const generateMockDocuments = () => [
    {
      id: 1,
      title: 'Q4 Financial Report',
      document_type: 'Report',
      file_name: 'q4_2025_report.pdf',
      file_size: 2048000,
      uploaded_by: 'John Smith',
      is_confidential: false,
      created_at: '2026-01-15'
    },
    {
      id: 2,
      title: 'Security Audit Results',
      document_type: 'Audit',
      file_name: 'security_audit_2026.pdf',
      file_size: 5120000,
      uploaded_by: 'Sarah Chen',
      is_confidential: true,
      created_at: '2026-01-10'
    },
    {
      id: 3,
      title: 'Project Charter - Website Redesign',
      document_type: 'Project',
      file_name: 'website_charter.docx',
      file_size: 1024000,
      uploaded_by: 'Mike Johnson',
      is_confidential: false,
      created_at: '2026-01-08'
    },
    {
      id: 4,
      title: 'Employee Handbook',
      document_type: 'Policy',
      file_name: 'employee_handbook_2026.pdf',
      file_size: 3072000,
      uploaded_by: 'Emma Davis',
      is_confidential: false,
      created_at: '2025-12-20'
    },
    {
      id: 5,
      title: 'Contract - GlobalTech Corp',
      document_type: 'Contract',
      file_name: 'contract_globaltech.pdf',
      file_size: 2560000,
      uploaded_by: 'Legal Team',
      is_confidential: true,
      created_at: '2025-12-15'
    }
  ];

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const docTypes = ['all', ...new Set(documents.map(d => d.document_type))];

  if (loading) {
    return <div className="documents-page loading">Loading documents...</div>;
  }

  return (
    <div className="documents-page">
      <div className="documents-header">
        <h1>Documents</h1>
        <button className="btn-primary">+ Upload Document</button>
      </div>

      <div className="documents-filter">
        {docTypes.map((type) => (
          <button
            key={type}
            className={`filter-btn ${filterType === type ? 'active' : ''}`}
            onClick={() => setFilterType(type)}
          >
            {type === 'all' ? 'All' : type}
          </button>
        ))}
      </div>

      <div className="documents-table">
        <div className="table-header">
          <div className="col-name">Document Name</div>
          <div className="col-type">Type</div>
          <div className="col-size">Size</div>
          <div className="col-uploaded">Uploaded By</div>
          <div className="col-date">Date</div>
          <div className="col-status">Status</div>
          <div className="col-actions">Actions</div>
        </div>

        {documents
          .filter((d) => filterType === 'all' || d.document_type === filterType)
          .map((doc) => (
            <div key={doc.id} className="table-row">
              <div className="col-name">
                <span className="doc-icon">📄</span>
                {doc.title}
              </div>
              <div className="col-type">{doc.document_type}</div>
              <div className="col-size">{formatFileSize(doc.file_size)}</div>
              <div className="col-uploaded">{doc.uploaded_by}</div>
              <div className="col-date">{new Date(doc.created_at).toLocaleDateString()}</div>
              <div className="col-status">
                {doc.is_confidential ? (
                  <span className="confidential-badge">🔒 Confidential</span>
                ) : (
                  <span className="public-badge">🔓 Public</span>
                )}
              </div>
              <div className="col-actions">
                <button className="action-btn">Download</button>
                <button className="action-btn">Share</button>
                <button className="action-btn">More</button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};

export default DocumentsPage;
