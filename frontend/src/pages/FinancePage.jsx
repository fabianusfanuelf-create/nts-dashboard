import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/FinancePage.css';

const FinancePage = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [summary, setSummary] = useState({ revenue: 0, outstanding: 0, overdue: 0 });

  useEffect(() => {
    fetchInvoices();
    fetchSummary();
  }, [filterStatus]);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      setInvoices(generateMockInvoices());
    } catch (error) {
      console.error('Error fetching invoices:', error);
      setInvoices(generateMockInvoices());
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    try {
      setSummary({
        revenue: 450000,
        outstanding: 125000,
        overdue: 35000
      });
    } catch (error) {
      console.error('Error fetching summary:', error);
    }
  };

  const generateMockInvoices = () => [
    {
      id: 1,
      invoice_number: 'INV-2026-001',
      client: 'TechCorp Solutions',
      amount: 125000,
      status: 'paid',
      issued_date: '2026-01-01',
      due_date: '2026-01-31',
      paid_date: '2026-01-15'
    },
    {
      id: 2,
      invoice_number: 'INV-2026-002',
      client: 'GlobalSupply Inc',
      amount: 85000,
      status: 'sent',
      issued_date: '2026-01-05',
      due_date: '2026-02-05',
      paid_date: null
    },
    {
      id: 3,
      invoice_number: 'INV-2026-003',
      client: 'Digital Marketing Pro',
      amount: 45000,
      status: 'paid',
      issued_date: '2025-12-15',
      due_date: '2026-01-15',
      paid_date: '2026-01-20'
    },
    {
      id: 4,
      invoice_number: 'INV-2026-004',
      client: 'CloudMax Solutions',
      amount: 65000,
      status: 'overdue',
      issued_date: '2025-11-20',
      due_date: '2025-12-20',
      paid_date: null
    },
    {
      id: 5,
      invoice_number: 'INV-2026-005',
      client: 'SecureNet LLC',
      amount: 95000,
      status: 'sent',
      issued_date: '2026-01-10',
      due_date: '2026-02-10',
      paid_date: null
    }
  ];

  const getStatusColor = (status) => {
    const colors = {
      paid: '#2ed573',
      sent: '#3498db',
      draft: '#95a5a6',
      overdue: '#e74c3c',
      cancelled: '#7f8c8d'
    };
    return colors[status] || '#7f8c8d';
  };

  if (loading) {
    return <div className="finance-page loading">Loading financial data...</div>;
  }

  return (
    <div className="finance-page">
      <div className="finance-header">
        <h1>Finance & Invoicing</h1>
        <button className="btn-primary">+ New Invoice</button>
      </div>

      {/* Summary Cards */}
      <div className="finance-summary">
        <div className="summary-card revenue">
          <div className="card-label">Total Revenue</div>
          <div className="card-value">${summary.revenue.toLocaleString()}</div>
          <div className="card-trend">✓ Paid invoices</div>
        </div>

        <div className="summary-card outstanding">
          <div className="card-label">Outstanding</div>
          <div className="card-value">${summary.outstanding.toLocaleString()}</div>
          <div className="card-trend">⏳ Awaiting payment</div>
        </div>

        <div className="summary-card overdue">
          <div className="card-label">Overdue</div>
          <div className="card-value">${summary.overdue.toLocaleString()}</div>
          <div className="card-trend">⚠ Action required</div>
        </div>
      </div>

      {/* Filter */}
      <div className="finance-filter">
        {['all', 'paid', 'sent', 'overdue', 'draft'].map((status) => (
          <button
            key={status}
            className={`filter-btn ${filterStatus === status ? 'active' : ''}`}
            onClick={() => setFilterStatus(status)}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {/* Invoices Table */}
      <div className="invoices-table">
        <div className="table-header">
          <div className="col-number">Invoice #</div>
          <div className="col-client">Client</div>
          <div className="col-amount">Amount</div>
          <div className="col-issued">Issued</div>
          <div className="col-due">Due</div>
          <div className="col-status">Status</div>
          <div className="col-actions">Actions</div>
        </div>

        {invoices
          .filter((inv) => filterStatus === 'all' || inv.status === filterStatus)
          .map((invoice) => (
            <div key={invoice.id} className="table-row">
              <div className="col-number">
                <strong>{invoice.invoice_number}</strong>
              </div>
              <div className="col-client">{invoice.client}</div>
              <div className="col-amount">${invoice.amount.toLocaleString()}</div>
              <div className="col-issued">{new Date(invoice.issued_date).toLocaleDateString()}</div>
              <div className="col-due">{new Date(invoice.due_date).toLocaleDateString()}</div>
              <div className="col-status">
                <span className="status-badge" style={{ background: getStatusColor(invoice.status) }}>
                  {invoice.status.toUpperCase()}
                </span>
              </div>
              <div className="col-actions">
                <button className="action-btn">View</button>
                <button className="action-btn">Send</button>
                <button className="action-btn">More</button>
              </div>
            </div>
          ))}
      </div>

      {/* Recent Transactions */}
      <div className="recent-section">
        <h2>Recent Transactions</h2>
        <div className="transactions-list">
          <div className="transaction-item">
            <span className="trans-type payment">Payment Received</span>
            <span className="trans-desc">INV-2026-001 from TechCorp Solutions</span>
            <span className="trans-amount">+$125,000</span>
            <span className="trans-date">Jan 15, 2026</span>
          </div>
          <div className="transaction-item">
            <span className="trans-type invoice">Invoice Sent</span>
            <span className="trans-desc">INV-2026-005 to SecureNet LLC</span>
            <span className="trans-amount">$95,000</span>
            <span className="trans-date">Jan 10, 2026</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinancePage;
