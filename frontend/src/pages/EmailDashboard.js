import React, { useEffect, useState } from 'react';
import axios from 'axios';
import StatCard from '../components/StatCard';
import './EmailDashboard.css';

function EmailDashboard() {
  const [stats, setStats] = useState({
    highPriority: 0,
    pending: 0,
    followUps: 0,
    newSales: 0
  });
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEmailData = async () => {
      try {
        setLoading(true);
        const [statsRes, emailsRes] = await Promise.all([
          axios.get('/api/emails/stats'),
          axios.get('/api/emails')
        ]);
        setStats(statsRes.data);
        setEmails(emailsRes.data);
      } catch (err) {
        setError('Failed to load email data');
        console.error('Error fetching email data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEmailData();
  }, []);

  if (loading) {
    return <div className="loading">Loading email dashboard...</div>;
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return '#cc0000';
      case 'medium':
        return '#ff9900';
      default:
        return '#0066cc';
    }
  };

  const getPriorityBadge = (priority) => {
    const colors = {
      high: '#fee',
      medium: '#fff3e0',
      low: '#f0f7ff'
    };
    const textColors = {
      high: '#cc0000',
      medium: '#ff6600',
      low: '#0066cc'
    };
    return (
      <span
        className="priority-badge"
        style={{
          backgroundColor: colors[priority] || colors.low,
          color: textColors[priority] || textColors.low
        }}
      >
        {priority?.toUpperCase() || 'NORMAL'}
      </span>
    );
  };

  return (
    <div className="email-dashboard">
      <h2 className="page-title">Email Management</h2>

      {error && <div className="error-banner">{error}</div>}

      <div className="stats-grid">
        <StatCard
          title="High Priority"
          value={stats.highPriority}
          subtext="Requires immediate action"
          icon="⚠️"
          color="#cc0000"
        />
        <StatCard
          title="Pending Response"
          value={stats.pending}
          subtext="Awaiting client feedback"
          icon="📝"
          color="#ff9900"
        />
        <StatCard
          title="Follow-ups"
          value={stats.followUps}
          subtext="Due within 48 hours"
          icon="🔔"
          color="#0066cc"
        />
        <StatCard
          title="New Sales"
          value={stats.newSales}
          subtext="This week"
          icon="💼"
          color="#009900"
        />
      </div>

      <div className="email-section">
        <h3 className="section-title">Recent Emails</h3>
        <div className="email-list">
          {emails.length === 0 ? (
            <p className="no-emails">No emails found</p>
          ) : (
            <table className="email-table">
              <thead>
                <tr>
                  <th>From</th>
                  <th>Subject</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {emails.map((email) => (
                  <tr key={email.id} className="email-row">
                    <td className="email-from">{email.from_email}</td>
                    <td className="email-subject">{email.subject}</td>
                    <td>{getPriorityBadge(email.priority)}</td>
                    <td>
                      <span
                        className={`status-badge ${email.status}`}
                      >
                        {email.status}
                      </span>
                    </td>
                    <td className="email-date">
                      {new Date(email.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="email-section">
        <h3 className="section-title">Quick Actions</h3>
        <div className="action-buttons">
          <button className="action-btn primary">✏️ Draft Email</button>
          <button className="action-btn">🔍 Search Emails</button>
          <button className="action-btn">📊 Email Analytics</button>
        </div>
      </div>
    </div>
  );
}

export default EmailDashboard;
