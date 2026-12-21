import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/InboxPage.css';

const InboxPage = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');
  const [selectedMessage, setSelectedMessage] = useState(null);

  useEffect(() => {
    fetchMessages();
  }, [filterType]);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      // This endpoint would need to be created in the backend
      // For now, we'll show the UI structure
      const response = await axios.get('/api/inbox', {
        params: { type: filterType !== 'all' ? filterType : undefined },
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setMessages(response.data.messages || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
      // Show mock data for demo
      setMessages(generateMockMessages());
    } finally {
      setLoading(false);
    }
  };

  const generateMockMessages = () => [
    {
      id: 1,
      type: 'approval',
      title: 'Budget Approval Required',
      from: 'finance@nts.com',
      date: new Date(),
      read: false,
      priority: 'high',
      description: 'Q1 2027 budget allocation needs your approval'
    },
    {
      id: 2,
      type: 'notification',
      title: 'Team Meeting Scheduled',
      from: 'admin@nts.com',
      date: new Date(Date.now() - 3600000),
      read: false,
      priority: 'medium',
      description: 'All-hands meeting scheduled for Monday 10 AM'
    },
    {
      id: 3,
      type: 'update',
      title: 'Project Status Update',
      from: 'projects@nts.com',
      date: new Date(Date.now() - 7200000),
      read: true,
      priority: 'low',
      description: 'NTS Dashboard Phase 1 completed successfully'
    },
    {
      id: 4,
      type: 'alert',
      title: 'Failed Check-in Detected',
      from: 'security@nts.com',
      date: new Date(Date.now() - 86400000),
      read: true,
      priority: 'high',
      description: 'Unauthorized office check-in attempt from outside office radius'
    }
  ];

  const getMessageIcon = (type) => {
    const icons = {
      approval: '📋',
      notification: '🔔',
      update: '📢',
      alert: '⚠️',
      message: '💬'
    };
    return icons[type] || '📧';
  };

  const getPriorityClass = (priority) => {
    return priority ? `priority-${priority}` : 'priority-low';
  };

  const formatDate = (date) => {
    const now = new Date();
    const diff = now - new Date(date);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (hours === 0) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days}d ago`;
    return new Date(date).toLocaleDateString();
  };

  const unreadCount = messages.filter(m => !m.read).length;

  return (
    <div className="inbox-page">
      <div className="inbox-header">
        <div className="inbox-title">
          <h1>Inbox</h1>
          {unreadCount > 0 && (
            <span className="unread-badge">{unreadCount} unread</span>
          )}
        </div>

        <div className="inbox-filters">
          <button
            className={`filter-btn ${filterType === 'all' ? 'active' : ''}`}
            onClick={() => setFilterType('all')}
          >
            All
          </button>
          <button
            className={`filter-btn ${filterType === 'approval' ? 'active' : ''}`}
            onClick={() => setFilterType('approval')}
          >
            Approvals
          </button>
          <button
            className={`filter-btn ${filterType === 'alert' ? 'active' : ''}`}
            onClick={() => setFilterType('alert')}
          >
            Alerts
          </button>
          <button
            className={`filter-btn ${filterType === 'unread' ? 'active' : ''}`}
            onClick={() => setFilterType('unread')}
          >
            Unread
          </button>
        </div>
      </div>

      <div className="inbox-layout">
        <div className="message-list">
          {loading ? (
            <div className="loading">Loading messages...</div>
          ) : messages.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <p>No messages</p>
            </div>
          ) : (
            messages.map(message => (
              <div
                key={message.id}
                className={`message-item ${!message.read ? 'unread' : ''} ${
                  selectedMessage?.id === message.id ? 'selected' : ''
                }`}
                onClick={() => setSelectedMessage(message)}
              >
                <div className="message-icon">
                  {getMessageIcon(message.type)}
                </div>
                <div className="message-content">
                  <div className="message-header">
                    <h3>{message.title}</h3>
                    <span className={`priority-indicator ${getPriorityClass(message.priority)}`}>
                      {message.priority}
                    </span>
                  </div>
                  <p className="message-from">{message.from}</p>
                  <p className="message-preview">{message.description}</p>
                </div>
                <div className="message-meta">
                  <span className="message-date">{formatDate(message.date)}</span>
                  {!message.read && <span className="read-indicator">●</span>}
                </div>
              </div>
            ))
          )}
        </div>

        {selectedMessage && (
          <div className="message-detail">
            <div className="detail-header">
              <div className="detail-title">
                <div className="detail-icon">{getMessageIcon(selectedMessage.type)}</div>
                <div>
                  <h2>{selectedMessage.title}</h2>
                  <p className="detail-from">From: {selectedMessage.from}</p>
                </div>
              </div>
              <button
                className="close-detail"
                onClick={() => setSelectedMessage(null)}
              >
                ✕
              </button>
            </div>

            <div className="detail-body">
              <p>{selectedMessage.description}</p>
              {selectedMessage.type === 'approval' && (
                <div className="approval-actions">
                  <button className="btn-approve">Approve</button>
                  <button className="btn-reject">Reject</button>
                </div>
              )}
            </div>

            <div className="detail-footer">
              <span className="detail-date">
                {new Date(selectedMessage.date).toLocaleString()}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InboxPage;
