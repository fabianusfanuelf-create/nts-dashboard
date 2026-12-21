import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/SettingsPage.css';

export default function SettingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({
    emailSyncInterval: 15,
    autoMarkAsRead: false,
    enableNotifications: true,
    theme: 'light',
    timezone: 'Africa/Windhoek'
  });

  const handleSettingChange = (key, value) => {
    setSettings({ ...settings, [key]: value });
  };

  const handleSave = () => {
    alert('Settings saved successfully!');
  };

  return (
    <div className="settings-page">
      <div className="page-header">
        <h1>Settings & Configuration</h1>
        <p>Manage system settings and preferences</p>
      </div>

      <div className="settings-container">
        <div className="settings-tabs">
          <button
            className={`tab-btn ${activeTab === 'general' ? 'active' : ''}`}
            onClick={() => setActiveTab('general')}
          >
            ⚙️ General
          </button>
          <button
            className={`tab-btn ${activeTab === 'email' ? 'active' : ''}`}
            onClick={() => setActiveTab('email')}
          >
            📧 Email
          </button>
          <button
            className={`tab-btn ${activeTab === 'notifications' ? 'active' : ''}`}
            onClick={() => setActiveTab('notifications')}
          >
            🔔 Notifications
          </button>
          <button
            className={`tab-btn ${activeTab === 'system' ? 'active' : ''}`}
            onClick={() => setActiveTab('system')}
          >
            🖥️ System
          </button>
        </div>

        <div className="settings-content">
          {activeTab === 'general' && (
            <div className="tab-pane">
              <h2>General Settings</h2>
              <div className="setting-group">
                <label>Theme</label>
                <select
                  value={settings.theme}
                  onChange={(e) => handleSettingChange('theme', e.target.value)}
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="auto">Auto (System)</option>
                </select>
              </div>

              <div className="setting-group">
                <label>Timezone</label>
                <select
                  value={settings.timezone}
                  onChange={(e) => handleSettingChange('timezone', e.target.value)}
                >
                  <option value="Africa/Windhoek">Africa/Windhoek</option>
                  <option value="Africa/Johannesburg">Africa/Johannesburg</option>
                  <option value="Europe/London">Europe/London</option>
                  <option value="America/New_York">America/New_York</option>
                </select>
              </div>

              <div className="setting-group">
                <label>Language</label>
                <select defaultValue="en">
                  <option value="en">English</option>
                  <option value="af">Afrikaans</option>
                </select>
              </div>
            </div>
          )}

          {activeTab === 'email' && (
            <div className="tab-pane">
              <h2>Email Settings</h2>
              <div className="setting-group">
                <label>Email Sync Interval (minutes)</label>
                <input
                  type="number"
                  min="5"
                  max="120"
                  value={settings.emailSyncInterval}
                  onChange={(e) => handleSettingChange('emailSyncInterval', parseInt(e.target.value))}
                />
                <small>How often to check for new emails (5-120 minutes)</small>
              </div>

              <div className="setting-group">
                <label>
                  <input
                    type="checkbox"
                    checked={settings.autoMarkAsRead}
                    onChange={(e) => handleSettingChange('autoMarkAsRead', e.target.checked)}
                  />
                  Automatically mark emails as read after 5 seconds
                </label>
              </div>

              <div className="setting-box">
                <h3>Email Accounts Status</h3>
                <div className="account-status">
                  <div className="status-item">
                    <span className="status-indicator active"></span>
                    <span>13 accounts syncing</span>
                  </div>
                  <div className="status-item">
                    <span className="status-indicator inactive"></span>
                    <span>11 accounts pending credentials</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="tab-pane">
              <h2>Notification Preferences</h2>
              <div className="setting-group">
                <label>
                  <input
                    type="checkbox"
                    checked={settings.enableNotifications}
                    onChange={(e) => handleSettingChange('enableNotifications', e.target.checked)}
                  />
                  Enable browser notifications
                </label>
              </div>

              <div className="setting-group">
                <label>Email notifications for:</label>
                <div className="checkbox-group">
                  <label>
                    <input type="checkbox" defaultChecked />
                    New high-priority emails
                  </label>
                  <label>
                    <input type="checkbox" defaultChecked />
                    New tender notices
                  </label>
                  <label>
                    <input type="checkbox" />
                    Daily summary
                  </label>
                </div>
              </div>

              <div className="setting-group">
                <label>Notification time</label>
                <input type="time" defaultValue="09:00" />
              </div>
            </div>
          )}

          {activeTab === 'system' && (
            <div className="tab-pane">
              <h2>System Information</h2>
              <div className="info-box">
                <div className="info-item">
                  <span className="label">NTS Dashboard Version:</span>
                  <span className="value">v1.0.0</span>
                </div>
                <div className="info-item">
                  <span className="label">API Version:</span>
                  <span className="value">v1.0.0</span>
                </div>
                <div className="info-item">
                  <span className="label">Database:</span>
                  <span className="value">PostgreSQL 15</span>
                </div>
                <div className="info-item">
                  <span className="label">Last Updated:</span>
                  <span className="value">2026-10-29 09:50</span>
                </div>
              </div>

              <div className="setting-box">
                <h3>System Status</h3>
                <div className="status-grid">
                  <div className="status-card">
                    <h4>Backend API</h4>
                    <span className="status-badge success">✓ Online</span>
                  </div>
                  <div className="status-card">
                    <h4>Email Sync</h4>
                    <span className="status-badge success">✓ Running</span>
                  </div>
                  <div className="status-card">
                    <h4>Database</h4>
                    <span className="status-badge success">✓ Connected</span>
                  </div>
                  <div className="status-card">
                    <h4>Email Accounts</h4>
                    <span className="status-badge warning">⚠ 13/24 Active</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="settings-footer">
        <button className="btn btn-secondary" onClick={() => window.history.back()}>
          Cancel
        </button>
        <button className="btn btn-primary" onClick={handleSave}>
          Save Settings
        </button>
      </div>
    </div>
  );
}
