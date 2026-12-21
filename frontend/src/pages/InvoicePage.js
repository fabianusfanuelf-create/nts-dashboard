import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/InvoicePage.css';

export default function InvoicePage() {
  const [invoices, setInvoices] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchInvoiceData();
  }, []);

  const fetchInvoiceData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('authToken');
      const headers = { Authorization: `Bearer ${token}` };

      const [invoicesRes, statsRes] = await Promise.all([
        axios.get('/api/invoices', { headers }),
        axios.get('/api/invoices/stats', { headers })
      ]);

      setInvoices(invoicesRes.data);
      setStats(statsRes.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch invoices');
    } finally {
      setLoading(false);
    }
  };

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesSearch =
      invoice.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.client_name.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = filterStatus === 'all' || invoice.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status) => {
    switch(status?.toLowerCase()) {
      case 'paid': return '#4caf50';
      case 'unpaid': return '#c33';
      case 'pending': return '#ff9800';
      default: return '#999';
    }
  };

  const daysOverdue = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diff = Math.ceil((today - due) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  if (loading) return <div className="loading">Loading invoices...</div>;

  return (
    <div className="invoice-page">
      <div className="page-header">
        <h1>Invoicing & Quotes</h1>
        <p>Manage invoices, track payments, and generate quotes</p>
      </div>

      {/* Stats Cards */}
      <div className="invoice-stats">
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-info">
            <div className="stat-value">N${(stats?.totalInvoiced30Days || 0).toLocaleString()}</div>
            <div className="stat-label">Invoiced (30 days)</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⚠️</div>
          <div className="stat-info">
            <div className="stat-value">N${(stats?.outstandingAmount || 0).toLocaleString()}</div>
            <div className="stat-label">Outstanding</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📝</div>
          <div className="stat-info">
            <div className="stat-value">{stats?.pendingQuotes || 0}</div>
            <div className="stat-label">Pending Quotes</div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="invoice-controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by invoice number or client name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>

        <div className="filters">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
            <option value="pending">Pending</option>
          </select>

          <button className="action-btn-primary">+ Create Invoice</button>

          <button
            onClick={() => {
              setSearchQuery('');
              setFilterStatus('all');
            }}
            className="reset-btn"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="results-info">
        Showing <strong>{filteredInvoices.length}</strong> of <strong>{invoices.length}</strong> invoices
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Invoice Table */}
      <div className="invoice-container">
        {filteredInvoices.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📊</div>
            <p>No invoices found</p>
          </div>
        ) : (
          <div className="invoice-table">
            <div className="table-header">
              <div className="col-invoice">Invoice #</div>
              <div className="col-client">Client</div>
              <div className="col-amount">Amount</div>
              <div className="col-due">Due Date</div>
              <div className="col-status">Status</div>
              <div className="col-actions">Actions</div>
            </div>

            {filteredInvoices.map((invoice) => {
              const overdue = daysOverdue(invoice.due_date);

              return (
                <div key={invoice.uuid} className="table-row">
                  <div className="col-invoice">
                    <div className="invoice-num">{invoice.invoice_number}</div>
                  </div>
                  <div className="col-client">{invoice.client_name}</div>
                  <div className="col-amount">N${invoice.amount?.toLocaleString()}</div>
                  <div className="col-due">
                    <div>{new Date(invoice.due_date).toLocaleDateString()}</div>
                    {overdue > 0 && (
                      <div className="overdue-badge">{overdue} days overdue</div>
                    )}
                  </div>
                  <div className="col-status">
                    <span
                      className={`status-badge ${invoice.status?.toLowerCase()}`}
                      style={{ backgroundColor: getStatusColor(invoice.status) }}
                    >
                      {invoice.status}
                    </span>
                  </div>
                  <div className="col-actions">
                    <button className="icon-btn" title="View">👁️</button>
                    <button className="icon-btn" title="Edit">✏️</button>
                    <button className="icon-btn" title="Download">⬇️</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
