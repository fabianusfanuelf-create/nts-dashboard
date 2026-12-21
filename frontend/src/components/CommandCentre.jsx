import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CheckIn from './CheckIn';
import '../styles/CommandCentre.css';

const CommandCentre = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewType, setViewType] = useState('financial'); // financial or calendar
  const [selectedSection, setSelectedSection] = useState(null);
  const [sectionData, setSectionData] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/dashboard/overview', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setDashboardData(response.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSectionClick = async (section) => {
    setSelectedSection(section);
    try {
      let response;
      switch (section) {
        case 'approvals':
          response = await axios.get('/api/approvals/pending', {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
          });
          break;
        case 'tasks':
          response = await axios.get('/api/tasks/', {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
          });
          break;
        default:
          return;
      }
      setSectionData(response.data);
    } catch (error) {
      console.error(`Error fetching ${section}:`, error);
    }
  };

  if (loading) {
    return <div className="command-centre loading">Loading...</div>;
  }

  if (!dashboardData) {
    return <div className="command-centre error">Failed to load dashboard</div>;
  }

  const { firstName, commandCentre, checkInStatus } = dashboardData;
  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'Good morning' : currentHour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="command-centre">
      {/* Header Section */}
      <div className="cc-header">
        <div className="greeting-section">
          <h1>{greeting}, {firstName}</h1>
          <p>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
        </div>

        <div className="time-controls">
          <button
            className={`time-btn ${viewType === 'financial' ? 'active' : ''}`}
            onClick={() => setViewType('financial')}
          >
            Financial year
          </button>
          <button
            className={`time-btn ${viewType === 'calendar' ? 'active' : ''}`}
            onClick={() => setViewType('calendar')}
          >
            Calendar year
          </button>
        </div>
      </div>

      {/* Check-in Section */}
      <div className="cc-check-in-section">
        <CheckIn onCheckInComplete={fetchDashboardData} />
      </div>

      {/* Motivation Message */}
      <div className="cc-motivation">
        <p>Focus on what matters most. The rest will follow.</p>
      </div>

      {/* Action Summary */}
      <div className="cc-actions-summary">
        <h2>Items needing attention</h2>

        {commandCentre.pendingApprovals > 0 && (
          <div className="action-item approval-alert">
            <div className="action-icon">📋</div>
            <div className="action-content">
              <div className="action-count">
                <strong>{commandCentre.pendingApprovals}</strong> {commandCentre.pendingApprovals === 1 ? 'approval needs' : 'approvals need'} your attention
              </div>
              <p>Opening an item does not clear it. It stays here until an authorized person completes the linked approval or intervention.</p>
              <button
                className="action-btn"
                onClick={() => handleSectionClick('approvals')}
              >
                Review Approvals →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Task Summary */}
      <div className="cc-task-summary">
        <h2>Items needing a decision</h2>
        <div className="task-count-header">
          <div className="count-badge">
            <span className="count-number">{commandCentre.pendingTasks}</span>
            <span className="count-label">Your tasks</span>
          </div>
          <div className="count-divider">•</div>
          <div className="count-info">
            Multiple work streams requiring your input
          </div>
        </div>

        {commandCentre.pendingTasks > 0 && (
          <div className="task-categories">
            <button
              className="task-category-btn"
              onClick={() => handleSectionClick('tasks')}
            >
              View All Tasks →
            </button>
          </div>
        )}

        {/* Deadline Tracking */}
        <div className="deadline-tracking">
          <div className="deadline-card">
            <div className="deadline-label">Due in 48h</div>
            <div className="deadline-number">{commandCentre.dueIn48h}</div>
          </div>

          <div className="deadline-card overdue">
            <div className="deadline-label">Overdue tasks</div>
            <div className="deadline-number">{commandCentre.overdueTasks}</div>
          </div>

          <div className="deadline-card">
            <div className="deadline-label">Away now</div>
            <div className="deadline-number">0</div>
          </div>
        </div>
      </div>

      {/* Section Detail View */}
      {selectedSection && sectionData && (
        <div className="section-detail-modal">
          <div className="modal-backdrop" onClick={() => setSelectedSection(null)} />
          <div className="modal-content">
            <div className="modal-header">
              <h2>{selectedSection === 'approvals' ? 'Pending Approvals' : 'Your Tasks'}</h2>
              <button className="close-btn" onClick={() => setSelectedSection(null)}>✕</button>
            </div>

            <div className="modal-body">
              {selectedSection === 'approvals' && (
                <div className="approval-list">
                  {sectionData.approvals?.map(approval => (
                    <div key={approval.id} className="approval-item">
                      <div className="approval-header">
                        <h3>{approval.title}</h3>
                        <span className={`priority-badge ${approval.priority}`}>{approval.priority}</span>
                      </div>
                      <p className="approval-requester">From: {approval.requester_email}</p>
                      <p className="approval-desc">{approval.description}</p>
                      <div className="approval-actions">
                        <button className="btn-approve">Approve</button>
                        <button className="btn-reject">Reject</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {selectedSection === 'tasks' && (
                <div className="task-list">
                  {sectionData.tasks?.map(task => (
                    <div key={task.id} className={`task-item status-${task.status}`}>
                      <div className="task-header">
                        <h3>{task.title}</h3>
                        <span className={`status-badge ${task.status}`}>{task.status}</span>
                      </div>
                      <p className="task-category">{task.category}</p>
                      <p className="task-due">Due: {new Date(task.due_date).toLocaleDateString()}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommandCentre;
