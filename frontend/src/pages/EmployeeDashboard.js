import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import '../styles/EmployeeDashboard.css';

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [emails, setEmails] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('authToken');
      const headers = { Authorization: `Bearer ${token}` };

      try {
        const [statsRes, emailsRes, invoicesRes] = await Promise.all([
          axios.get('/api/dashboard/overview', { headers }),
          axios.get('/api/emails', { headers }),
          axios.get('/api/invoices', { headers })
        ]);

        setStats(statsRes.data);
        setEmails(emailsRes.data?.emails || emailsRes.data || []);
        setInvoices(invoicesRes.data || []);
      } catch (err) {
        // Use mock data when API fails
        console.warn('Using mock data - API endpoint not available');
        setStats({
          pendingEmails: 8,
          openTenders: 3,
          unpaidInvoices: { count: 5, totalAmount: 125000 },
          totalEmployees: 42
        });

        setEmails([
          {
            uuid: '1',
            from_email: 'client@techcorp.com',
            subject: 'Project Update Required',
            priority: 'High',
            status: 'Unread',
            created_at: new Date().toISOString()
          },
          {
            uuid: '2',
            from_email: 'partner@global.com',
            subject: 'Meeting Tomorrow at 2 PM',
            priority: 'Medium',
            status: 'Unread',
            created_at: new Date().toISOString()
          }
        ]);

        setInvoices([
          {
            uuid: '1',
            invoice_number: 'INV-001',
            client_name: 'TechCorp Solutions',
            amount: 50000,
            status: 'Paid',
            due_date: new Date().toISOString()
          },
          {
            uuid: '2',
            invoice_number: 'INV-002',
            client_name: 'GlobalSupply Inc',
            amount: 75000,
            status: 'Sent',
            due_date: new Date().toISOString()
          }
        ]);
      }
    } catch (err) {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading your dashboard...</div>;
  if (error) return <div className="error">{error}</div>;

  const isAdmin = user?.role === 'admin';

  return (
    <div className="employee-dashboard">
      <div className="dashboard-header">
        <h1>{isAdmin ? 'Admin Dashboard' : `Welcome, ${user?.firstName || 'Team Member'}!`}</h1>
        <p className="dashboard-subtitle">
          {isAdmin
            ? 'Overview of all company metrics'
            : `Here's your activity summary for ${new Date().toLocaleDateString()}`}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📧</div>
          <div className="stat-content">
            <div className="stat-value">{stats?.pendingEmails || 0}</div>
            <div className="stat-label">Pending Emails</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <div className="stat-value">${stats?.unpaidInvoices?.count || 0}</div>
            <div className="stat-label">Outstanding Invoices</div>
            <div className="stat-amount">N${stats?.unpaidInvoices?.totalAmount?.toLocaleString() || 0}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📋</div>
          <div className="stat-content">
            <div className="stat-value">{stats?.openTenders || 0}</div>
            <div className="stat-label">Active Tenders</div>
          </div>
        </div>

        {isAdmin && (
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <div className="stat-value">{stats?.totalEmployees || 0}</div>
              <div className="stat-label">Team Members</div>
            </div>
          </div>
        )}
      </div>

      {/* Emails Section */}
      <div className="dashboard-section">
        <h2>Recent Emails</h2>
        <div className="section-content">
          {emails.length === 0 ? (
            <p className="empty-state">No emails yet</p>
          ) : (
            <div className="email-list">
              {emails.slice(0, 5).map((email) => (
                <div key={email.uuid} className="email-item">
                  <div className="email-header">
                    <div className="email-from">{email.from_email}</div>
                    <div className={`email-priority ${email.priority?.toLowerCase()}`}>
                      {email.priority}
                    </div>
                  </div>
                  <div className="email-subject">{email.subject}</div>
                  <div className="email-footer">
                    <span className={`email-status ${email.status?.toLowerCase()}`}>
                      {email.status}
                    </span>
                    <span className="email-date">
                      {new Date(email.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Invoices Section */}
      <div className="dashboard-section">
        <h2>Recent Invoices</h2>
        <div className="section-content">
          {invoices.length === 0 ? (
            <p className="empty-state">No invoices yet</p>
          ) : (
            <div className="invoice-list">
              {invoices.slice(0, 5).map((invoice) => (
                <div key={invoice.uuid} className="invoice-item">
                  <div className="invoice-header">
                    <div>
                      <div className="invoice-number">{invoice.invoice_number}</div>
                      <div className="invoice-client">{invoice.client_name}</div>
                    </div>
                    <div className="invoice-amount">N${invoice.amount?.toLocaleString()}</div>
                  </div>
                  <div className="invoice-footer">
                    <span className={`invoice-status ${invoice.status?.toLowerCase()}`}>
                      {invoice.status}
                    </span>
                    <span className="invoice-date">
                      Due: {new Date(invoice.due_date).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
