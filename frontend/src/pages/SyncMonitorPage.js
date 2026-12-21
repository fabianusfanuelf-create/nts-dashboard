import React, { useState, useEffect } from 'react';
import '../styles/SyncMonitorPage.css';

export default function SyncMonitorPage() {
  const [syncAccounts, setSyncAccounts] = useState([
    {
      id: 1,
      email: 'info@namtech.com.na',
      company: 'Namibia Technology Solutions',
      status: 'syncing',
      lastSync: '2026-10-29 09:45',
      emailsCount: 125,
      syncProgress: 85
    },
    {
      id: 2,
      email: 'fanuel@namtech.com.na',
      company: 'Namibia Technology Solutions',
      status: 'synced',
      lastSync: '2026-10-29 09:30',
      emailsCount: 45,
      syncProgress: 100
    },
    {
      id: 3,
      email: 'gisbert@namtech.com.na',
      company: 'Namibia Technology Solutions',
      status: 'error',
      lastSync: '2026-10-28 15:00',
      emailsCount: 0,
      syncProgress: 0,
      error: 'Invalid credentials'
    },
    {
      id: 4,
      email: 'info@effectivemedia.com.na',
      company: 'Effective Media Group',
      status: 'synced',
      lastSync: '2026-10-29 09:15',
      emailsCount: 87,
      syncProgress: 100
    },
    {
      id: 5,
      email: 'david@efficientegroup.com',
      company: 'Efficiente Investment Group',
      status: 'pending',
      lastSync: 'Never',
      emailsCount: 0,
      syncProgress: 0,
      error: 'Credentials not configured'
    }
  ]);

  const [logs, setLogs] = useState([
    { time: '09:50', account: 'info@namtech.com.na', message: 'Synced 12 new emails', type: 'success' },
    { time: '09:45', account: 'fanuel@namtech.com.na', message: 'Sync completed successfully', type: 'success' },
    { time: '09:30', account: 'info@effectivemedia.com.na', message: 'Synced 5 new emails', type: 'success' },
    { time: '09:15', account: 'gisbert@namtech.com.na', message: 'Connection failed: Invalid credentials', type: 'error' },
    { time: '09:00', account: 'david@efficientegroup.com', message: 'Skipped: Credentials not configured', type: 'warning' }
  ]);

  const [autoRefresh, setAutoRefresh] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        setSyncAccounts(accounts =>
          accounts.map(acc =>
            acc.status === 'syncing' && Math.random() > 0.7
              ? { ...acc, status: 'synced', syncProgress: 100 }
              : acc
          )
        );
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const handleManualSync = (accountId) => {
    setSyncAccounts(accounts =>
      accounts.map(acc =>
        acc.id === accountId ? { ...acc, status: 'syncing', syncProgress: 0 } : acc
      )
    );
    setTimeout(() => {
      setSyncAccounts(accounts =>
        accounts.map(acc =>
          acc.id === accountId
            ? { ...acc, status: 'synced', syncProgress: 100, lastSync: new Date().toLocaleTimeString() }
            : acc
        )
      );
    }, 2000);
  };

  const filteredAccounts = filterStatus === 'all'
    ? syncAccounts
    : syncAccounts.filter(acc => acc.status === filterStatus);

  const stats = {
    total: syncAccounts.length,
    synced: syncAccounts.filter(a => a.status === 'synced').length,
    syncing: syncAccounts.filter(a => a.status === 'syncing').length,
    errors: syncAccounts.filter(a => a.status === 'error').length,
    totalEmails: syncAccounts.reduce((sum, a) => sum + a.emailsCount, 0)
  };

  return (
    <div className="sync-monitor-page">
      <div className="page-header">
        <div>
          <h1>Email Sync Monitor</h1>
          <p>Monitor email synchronization status across all accounts</p>
        </div>
        <div className="header-controls">
          <label className="auto-refresh-toggle">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
            />
            Auto-refresh
          </label>
        </div>
      </div>

      <div className="sync-stats">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-info">
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Total Accounts</div>
          </div>
        </div>
        <div className="stat-card success">
          <div className="stat-icon">✓</div>
          <div className="stat-info">
            <div className="stat-value">{stats.synced}</div>
            <div className="stat-label">Synced</div>
          </div>
        </div>
        <div className="stat-card warning">
          <div className="stat-icon">⟳</div>
          <div className="stat-info">
            <div className="stat-value">{stats.syncing}</div>
            <div className="stat-label">Syncing</div>
          </div>
        </div>
        <div className="stat-card error">
          <div className="stat-icon">⚠</div>
          <div className="stat-info">
            <div className="stat-value">{stats.errors}</div>
            <div className="stat-label">Errors</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📧</div>
          <div className="stat-info">
            <div className="stat-value">{stats.totalEmails}</div>
            <div className="stat-label">Total Emails</div>
          </div>
        </div>
      </div>

      <div className="filters">
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="all">All Accounts</option>
          <option value="synced">Synced</option>
          <option value="syncing">Syncing</option>
          <option value="error">Errors</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      <div className="accounts-grid">
        {filteredAccounts.map(account => (
          <div key={account.id} className={`account-card ${account.status}`}>
            <div className="account-header">
              <div className="account-info">
                <h3>{account.email}</h3>
                <p className="company-name">{account.company}</p>
              </div>
              <div className={`status-badge ${account.status}`}>
                {account.status === 'synced' && '✓ Synced'}
                {account.status === 'syncing' && '⟳ Syncing'}
                {account.status === 'error' && '⚠ Error'}
                {account.status === 'pending' && '○ Pending'}
              </div>
            </div>

            {account.status === 'syncing' && (
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${account.syncProgress}%` }}></div>
              </div>
            )}

            {account.error && (
              <div className="error-message">
                <strong>Error:</strong> {account.error}
              </div>
            )}

            <div className="account-details">
              <div className="detail-item">
                <span className="label">Emails:</span>
                <span className="value">{account.emailsCount}</span>
              </div>
              <div className="detail-item">
                <span className="label">Last Sync:</span>
                <span className="value">{account.lastSync}</span>
              </div>
            </div>

            <button
              className={`sync-btn ${account.status === 'syncing' ? 'disabled' : ''}`}
              onClick={() => handleManualSync(account.id)}
              disabled={account.status === 'syncing'}
            >
              {account.status === 'syncing' ? 'Syncing...' : 'Sync Now'}
            </button>
          </div>
        ))}
      </div>

      <div className="sync-logs">
        <h2>Sync Activity Log</h2>
        <div className="logs-container">
          {logs.map((log, idx) => (
            <div key={idx} className={`log-entry ${log.type}`}>
              <span className="log-time">{log.time}</span>
              <span className="log-account">{log.account}</span>
              <span className="log-message">{log.message}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="sync-settings">
        <h2>Sync Schedule</h2>
        <div className="setting-item">
          <span>Next scheduled sync:</span>
          <strong>2026-10-29 10:00 (in 10 minutes)</strong>
        </div>
        <div className="setting-item">
          <span>Sync interval:</span>
          <strong>Every 15 minutes</strong>
        </div>
        <div className="setting-item">
          <span>Last full sync:</span>
          <strong>2026-10-29 09:45</strong>
        </div>
        <button className="btn btn-primary" style={{ marginTop: '15px' }}>
          Configure Schedule
        </button>
      </div>
    </div>
  );
}
