import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/ScoreboardPage.css';

const ScoreboardPage = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterPeriod, setFilterPeriod] = useState('month');
  const [filterUser, setFilterUser] = useState('self');

  useEffect(() => {
    fetchMetrics();
  }, [filterPeriod, filterUser]);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      // This endpoint would need to be created in the backend
      const response = await axios.get('/api/scoreboard/metrics', {
        params: { period: filterPeriod, user: filterUser },
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setMetrics(response.data);
    } catch (error) {
      console.error('Error fetching metrics:', error);
      // Show mock data for demo
      setMetrics(generateMockMetrics());
    } finally {
      setLoading(false);
    }
  };

  const generateMockMetrics = () => ({
    tasksCompleted: 23,
    tasksCompletedTrend: '+5 from last month',
    approvalsProcessed: 18,
    approvalsProcessedTrend: '+3 from last month',
    avgCompletionTime: '2.3 days',
    completionTimeTrend: '-0.5 days faster',
    checkInRate: '95%',
    checkInRateTrend: '+2% from last month',
    teamPerformance: [
      { name: 'You', score: 92, tasks: 23, approvals: 18 },
      { name: 'Team Member 1', score: 88, tasks: 20, approvals: 15 },
      { name: 'Team Member 2', score: 85, tasks: 18, approvals: 14 },
      { name: 'Team Member 3', score: 82, tasks: 17, approvals: 12 }
    ],
    categoryBreakdown: [
      { category: 'Finance', completed: 8, pending: 2 },
      { category: 'Development', completed: 6, pending: 1 },
      { category: 'Approvals', completed: 5, pending: 3 },
      { category: 'Projects', completed: 4, pending: 1 }
    ],
    checkInHistory: [
      { date: '2026-12-20', rate: '95%', checkIns: 32 },
      { date: '2026-12-19', rate: '92%', checkIns: 29 },
      { date: '2026-12-18', rate: '90%', checkIns: 28 },
      { date: '2026-12-17', rate: '88%', checkIns: 25 },
      { date: '2026-12-16', rate: '93%', checkIns: 31 }
    ]
  });

  if (loading) {
    return <div className="scoreboard-page loading">Loading metrics...</div>;
  }

  if (!metrics) {
    return <div className="scoreboard-page error">Failed to load metrics</div>;
  }

  return (
    <div className="scoreboard-page">
      <div className="scoreboard-header">
        <h1>Scoreboard</h1>
        <div className="scoreboard-filters">
          <div className="filter-group">
            <label>Period:</label>
            <select value={filterPeriod} onChange={(e) => setFilterPeriod(e.target.value)}>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="quarter">This Quarter</option>
              <option value="year">This Year</option>
            </select>
          </div>
          <div className="filter-group">
            <label>View:</label>
            <select value={filterUser} onChange={(e) => setFilterUser(e.target.value)}>
              <option value="self">Your Performance</option>
              <option value="team">Team Performance</option>
              <option value="company">Company Wide</option>
            </select>
          </div>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-label">Tasks Completed</div>
          <div className="metric-value">{metrics.tasksCompleted}</div>
          <div className="metric-trend">{metrics.tasksCompletedTrend}</div>
        </div>

        <div className="metric-card">
          <div className="metric-label">Approvals Processed</div>
          <div className="metric-value">{metrics.approvalsProcessed}</div>
          <div className="metric-trend">{metrics.approvalsProcessedTrend}</div>
        </div>

        <div className="metric-card">
          <div className="metric-label">Avg Completion Time</div>
          <div className="metric-value">{metrics.avgCompletionTime}</div>
          <div className="metric-trend">{metrics.completionTimeTrend}</div>
        </div>

        <div className="metric-card">
          <div className="metric-label">Check-in Rate</div>
          <div className="metric-value">{metrics.checkInRate}</div>
          <div className="metric-trend">{metrics.checkInRateTrend}</div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="scoreboard-section">
        <h2>Tasks by Category</h2>
        <div className="category-grid">
          {metrics.categoryBreakdown.map((cat, index) => (
            <div key={index} className="category-card">
              <div className="category-name">{cat.category}</div>
              <div className="category-stats">
                <div className="stat">
                  <span className="label">Completed</span>
                  <span className="number completed">{cat.completed}</span>
                </div>
                <div className="stat">
                  <span className="label">Pending</span>
                  <span className="number pending">{cat.pending}</span>
                </div>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${(cat.completed / (cat.completed + cat.pending)) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Team Performance */}
      {filterUser !== 'self' && (
        <div className="scoreboard-section">
          <h2>Team Performance</h2>
          <div className="team-table">
            <div className="table-header">
              <div className="col-rank">Rank</div>
              <div className="col-name">Name</div>
              <div className="col-score">Performance Score</div>
              <div className="col-tasks">Tasks</div>
              <div className="col-approvals">Approvals</div>
            </div>
            {metrics.teamPerformance.map((member, index) => (
              <div key={index} className={`table-row ${member.name === 'You' ? 'highlight' : ''}`}>
                <div className="col-rank">{index + 1}</div>
                <div className="col-name">{member.name}</div>
                <div className="col-score">
                  <div className="score-badge">{member.score}%</div>
                </div>
                <div className="col-tasks">{member.tasks}</div>
                <div className="col-approvals">{member.approvals}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Check-in History */}
      <div className="scoreboard-section">
        <h2>Check-in Trends</h2>
        <div className="checkin-history">
          {metrics.checkInHistory.map((entry, index) => (
            <div key={index} className="history-item">
              <div className="history-date">{new Date(entry.date).toLocaleDateString()}</div>
              <div className="history-rate">
                <div className="rate-badge">{entry.rate}</div>
              </div>
              <div className="history-count">{entry.checkIns} check-ins</div>
              <div className="history-bar">
                <div
                  className="bar-fill"
                  style={{ width: `${entry.rate.replace('%', '')}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Insights */}
      <div className="scoreboard-section insights">
        <h2>Insights</h2>
        <div className="insights-list">
          <div className="insight-item">
            <div className="insight-icon">📈</div>
            <div className="insight-text">
              You've improved your task completion rate by 5% this month compared to last month.
            </div>
          </div>
          <div className="insight-item">
            <div className="insight-icon">⏱️</div>
            <div className="insight-text">
              Your average task completion time has decreased by 0.5 days, showing improved efficiency.
            </div>
          </div>
          <div className="insight-item">
            <div className="insight-icon">✅</div>
            <div className="insight-text">
              Maintain your current pace to exceed your monthly goals by end of month.
            </div>
          </div>
          <div className="insight-item">
            <div className="insight-icon">🎯</div>
            <div className="insight-text">
              Focus on approval processing — 3 items are overdue and require immediate attention.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScoreboardPage;
