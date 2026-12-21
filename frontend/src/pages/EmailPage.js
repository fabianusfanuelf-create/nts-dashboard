import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import '../styles/EmailPage.css';

export default function EmailPage() {
  const { user } = useAuth();
  const [emails, setEmails] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');

  useEffect(() => {
    fetchEmailData();
  }, [user]);

  const fetchEmailData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('authToken');
      const headers = { Authorization: `Bearer ${token}` };

      const [emailsRes, statsRes] = await Promise.all([
        axios.get('/api/emails', { headers }),
        axios.get('/api/emails/stats', { headers })
      ]);

      // Handle both real API and mock data formats
      const emailsData = emailsRes.data.emails || emailsRes.data || [];
      setEmails(emailsData);

      // Stats from real API
      setStats({
        highPriority: statsRes.data?.high_priority || 0,
        pending: statsRes.data?.total || 0,
        followUps: 0,
        newSales: 0
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch emails');
      setEmails([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredEmails = emails.filter((email) => {
    const matchesSearch =
      (email.subject || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (email.from_address || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesPriority = filterPriority === 'all' || email.priority === filterPriority;
    const matchesStatus = filterStatus === 'all' || (email.is_read ? 'read' : 'unread') === filterStatus;
    const matchesCategory = filterCategory === 'all' || email.email_company === filterCategory;

    return matchesSearch && matchesPriority && matchesStatus && matchesCategory;
  });

  if (loading) return <div className="loading">Loading emails...</div>;

  return (
    <div className="email-page">
      <div className="page-header">
        <h1>Email Management</h1>
        <p>Manage and track all your emails in one place</p>
      </div>

      {/* Stats Cards */}
      <div className="email-stats">
        <div className="stat-card">
          <div className="stat-icon">⚡</div>
          <div className="stat-info">
            <div className="stat-value">{stats?.highPriority || 0}</div>
            <div className="stat-label">High Priority</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-info">
            <div className="stat-value">{stats?.pending || 0}</div>
            <div className="stat-label">Pending</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">↩️</div>
          <div className="stat-info">
            <div className="stat-value">{stats?.followUps || 0}</div>
            <div className="stat-label">Follow-ups</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🎯</div>
          <div className="stat-info">
            <div className="stat-value">{stats?.newSales || 0}</div>
            <div className="stat-label">New Sales</div>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="email-controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by subject or sender..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>

        <div className="filters">
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="read">Read</option>
            <option value="unread">Unread</option>
            <option value="archived">Archived</option>
          </select>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Categories</option>
            <option value="new-sales">New Sales</option>
            <option value="follow-up">Follow-up</option>
            <option value="support">Support</option>
            <option value="other">Other</option>
          </select>

          <button
            onClick={() => {
              setSearchQuery('');
              setFilterPriority('all');
              setFilterStatus('all');
              setFilterCategory('all');
            }}
            className="reset-btn"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Results Counter */}
      <div className="results-info">
        Showing <strong>{filteredEmails.length}</strong> of <strong>{emails.length}</strong> emails
      </div>

      {/* Email List */}
      <div className="email-list">
        {error && <div className="error-message">{error}</div>}

        {filteredEmails.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <p>No emails match your filters</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setFilterPriority('all');
                setFilterStatus('all');
                setFilterCategory('all');
              }}
              className="reset-link"
            >
              Clear filters
            </button>
          </div>
        ) : (
          filteredEmails.map((email) => (
            <div key={email.id} className="email-card">
              <div className="email-card-header">
                <div className="email-sender">
                  <div className="sender-avatar">
                    {(email.from_address || email.from_name || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div className="sender-info">
                    <div className="from-email">{email.from_address || 'Unknown'}</div>
                    <div className="email-date">
                      {new Date(email.received_at).toLocaleString()}
                    </div>
                  </div>
                </div>
                <div className="email-badges">
                  <span className={`badge priority ${email.priority?.toLowerCase()}`}>
                    {email.priority || 'normal'}
                  </span>
                  <span className={`badge status ${email.is_read ? 'read' : 'unread'}`}>
                    {email.is_read ? 'Read' : 'Unread'}
                  </span>
                </div>
              </div>

              <div className="email-body">
                <h3 className="email-subject">{email.subject}</h3>
              </div>

              <div className="email-footer">
                <span className="email-category">
                  📁 {email.email_company || 'Uncategorized'}
                </span>
                <div className="email-actions">
                  <button className="action-btn" title="Mark as important">⭐</button>
                  <button className="action-btn" title="Archive">📦</button>
                  <button className="action-btn" title="More options">⋮</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
