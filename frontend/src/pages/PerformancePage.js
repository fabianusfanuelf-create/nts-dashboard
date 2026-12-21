import React, { useState } from 'react';
import '../styles/PerformancePage.css';

export default function PerformancePage() {
  const [metrics] = useState([
    { id: 1, name: 'Revenue Generated', value: 'N$2.4M', trend: '+18%', icon: '💰', color: '#4caf50' },
    { id: 2, name: 'Projects Completed', value: '24', trend: '+5', icon: '✅', color: '#2196f3' },
    { id: 3, name: 'Client Satisfaction', value: '4.8/5', trend: '+0.2', icon: '⭐', color: '#ff9800' },
    { id: 4, name: 'Response Time', value: '2.3h', trend: '-0.5h', icon: '⚡', color: '#f44336' },
    { id: 5, name: 'Quotes Won', value: '78%', trend: '+5%', icon: '🎯', color: '#9c27b0' },
    { id: 6, name: 'Active Clients', value: '42', trend: '+8', icon: '👥', color: '#00bcd4' },
  ]);

  const [teamPerformance] = useState([
    { name: 'John Smith', email: 'john@nts.com', revenue: 'N$580K', projects: 6, satisfaction: '4.9/5', status: 'Active' },
    { name: 'Amara Banda', email: 'amara@nts.com', revenue: 'N$620K', projects: 7, satisfaction: '4.8/5', status: 'Active' },
    { name: 'Thabiso Ndlela', email: 'thabiso@nts.com', revenue: 'N$540K', projects: 5, satisfaction: '4.7/5', status: 'Active' },
    { name: 'Leah Groenewald', email: 'leah@nts.com', revenue: 'N$510K', projects: 4, satisfaction: '4.8/5', status: 'Active' },
    { name: 'David Okonkwo', email: 'david@nts.com', revenue: 'N$550K', projects: 6, satisfaction: '4.9/5', status: 'Active' },
  ]);

  return (
    <div className="performance-page">
      <div className="page-header">
        <h1>Performance Metrics</h1>
        <p>Track company and team performance indicators</p>
      </div>

      {/* Key Metrics */}
      <div className="metrics-grid">
        {metrics.map((metric) => (
          <div key={metric.id} className="metric-card" style={{ borderTopColor: metric.color }}>
            <div className="metric-icon">{metric.icon}</div>
            <div className="metric-content">
              <div className="metric-label">{metric.name}</div>
              <div className="metric-value">{metric.value}</div>
              <div className="metric-trend" style={{ color: metric.trend.includes('-') ? '#4caf50' : '#ff9800' }}>
                {metric.trend}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Team Performance */}
      <div className="team-section">
        <h2>Team Performance</h2>
        <div className="team-table-container">
          <table className="team-table">
            <thead>
              <tr>
                <th>Team Member</th>
                <th>Revenue</th>
                <th>Projects</th>
                <th>Satisfaction</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {teamPerformance.map((member, index) => (
                <tr key={index}>
                  <td className="member-cell">
                    <div className="member-avatar">{member.name.charAt(0)}</div>
                    <div className="member-info">
                      <div className="member-name">{member.name}</div>
                      <div className="member-email">{member.email}</div>
                    </div>
                  </td>
                  <td className="revenue-cell">{member.revenue}</td>
                  <td className="projects-cell">{member.projects}</td>
                  <td className="satisfaction-cell">{member.satisfaction}</td>
                  <td className="status-cell">
                    <span className="status-badge active">{member.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Monthly Overview */}
      <div className="overview-section">
        <h2>Monthly Overview</h2>
        <div className="overview-cards">
          <div className="overview-card">
            <div className="overview-label">Total Revenue</div>
            <div className="overview-value">N$2.8M</div>
            <div className="overview-meta">Last 30 days</div>
          </div>

          <div className="overview-card">
            <div className="overview-label">Pending Invoices</div>
            <div className="overview-value">N$480K</div>
            <div className="overview-meta">12 invoices</div>
          </div>

          <div className="overview-card">
            <div className="overview-label">Win Rate</div>
            <div className="overview-value">78%</div>
            <div className="overview-meta">32 of 41 quotes</div>
          </div>

          <div className="overview-card">
            <div className="overview-label">Avg Response Time</div>
            <div className="overview-value">2.3 hrs</div>
            <div className="overview-meta">To client inquiries</div>
          </div>
        </div>
      </div>

      {/* Goals */}
      <div className="goals-section">
        <h2>Q4 Goals Progress</h2>
        <div className="goals-list">
          <div className="goal-item">
            <div className="goal-header">
              <span className="goal-name">Revenue Target: N$3.2M</span>
              <span className="goal-percent">75%</span>
            </div>
            <div className="goal-progress">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: '75%' }}></div>
              </div>
            </div>
          </div>

          <div className="goal-item">
            <div className="goal-header">
              <span className="goal-name">Project Completion: 32 projects</span>
              <span className="goal-percent">75%</span>
            </div>
            <div className="goal-progress">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: '75%' }}></div>
              </div>
            </div>
          </div>

          <div className="goal-item">
            <div className="goal-header">
              <span className="goal-name">Client Satisfaction: 4.8/5</span>
              <span className="goal-percent">96%</span>
            </div>
            <div className="goal-progress">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: '96%' }}></div>
              </div>
            </div>
          </div>

          <div className="goal-item">
            <div className="goal-header">
              <span className="goal-name">New Clients: 50 clients</span>
              <span className="goal-percent">84%</span>
            </div>
            <div className="goal-progress">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: '84%' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
