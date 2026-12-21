import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/MyDayPage.css';

const MyDayPage = () => {
  const [todayTasks, setTodayTasks] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [focusMode, setFocusMode] = useState(false);

  useEffect(() => {
    fetchMyDay();
  }, []);

  const fetchMyDay = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/my-day', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setTodayTasks(response.data.tasks || []);
      setUpcomingEvents(response.data.events || []);
    } catch (error) {
      console.error('Error fetching my day:', error);
      setTodayTasks(generateMockTasks());
      setUpcomingEvents(generateMockEvents());
    } finally {
      setLoading(false);
    }
  };

  const generateMockTasks = () => [
    {
      id: 1,
      title: 'Review Q1 Budget',
      priority: 'high',
      status: 'pending',
      dueTime: '10:00 AM',
      category: 'Finance'
    },
    {
      id: 2,
      title: 'Team Standup',
      priority: 'medium',
      status: 'pending',
      dueTime: '11:00 AM',
      category: 'Meeting'
    },
    {
      id: 3,
      title: 'Review Phase 1 Implementation',
      priority: 'high',
      status: 'in_progress',
      dueTime: '02:00 PM',
      category: 'Development'
    },
    {
      id: 4,
      title: 'Approval: Dashboard Design',
      priority: 'medium',
      status: 'pending',
      dueTime: '03:00 PM',
      category: 'Approval'
    }
  ];

  const generateMockEvents = () => [
    {
      id: 1,
      title: 'Team Standup',
      time: '11:00 AM',
      duration: 30,
      attendees: 5,
      location: 'Conference Room A'
    },
    {
      id: 2,
      title: 'Client Call - NTS Dashboard',
      time: '02:00 PM',
      duration: 60,
      attendees: 3,
      location: 'Video Call'
    }
  ];

  const getTaskIcon = (category) => {
    const icons = {
      Finance: '💰',
      Meeting: '👥',
      Development: '👨‍💻',
      Approval: '📋',
      Email: '📧'
    };
    return icons[category] || '📌';
  };

  const getPriorityColor = (priority) => {
    return {
      high: '#e74c3c',
      medium: '#f39c12',
      low: '#27ae60'
    }[priority] || '#7f8c8d';
  };

  const toggleTaskStatus = async (taskId) => {
    // This would call the backend to update task status
    setTodayTasks(todayTasks.map(task =>
      task.id === taskId
        ? { ...task, status: task.status === 'completed' ? 'pending' : 'completed' }
        : task
    ));
  };

  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'Good morning' : currentHour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className={`my-day-page ${focusMode ? 'focus-mode' : ''}`}>
      <div className="my-day-header">
        <div className="header-content">
          <h1>{greeting}</h1>
          <p>Here's your focus for today</p>
        </div>
        <button
          className={`focus-toggle ${focusMode ? 'active' : ''}`}
          onClick={() => setFocusMode(!focusMode)}
        >
          {focusMode ? '🎯 Focus Mode: On' : '👁️ Focus Mode: Off'}
        </button>
      </div>

      <div className="my-day-layout">
        <div className="today-section">
          <div className="section-header">
            <h2>Today's Tasks</h2>
            <span className="task-count">
              {todayTasks.filter(t => t.status !== 'completed').length} to do
            </span>
          </div>

          {loading ? (
            <div className="loading">Loading your day...</div>
          ) : todayTasks.length === 0 ? (
            <div className="empty-state">
              <p>🎉 No tasks scheduled for today!</p>
            </div>
          ) : (
            <div className="task-list">
              {todayTasks.map(task => (
                <div
                  key={task.id}
                  className={`task-card status-${task.status}`}
                >
                  <div className="task-checkbox">
                    <input
                      type="checkbox"
                      checked={task.status === 'completed'}
                      onChange={() => toggleTaskStatus(task.id)}
                      id={`task-${task.id}`}
                    />
                    <label htmlFor={`task-${task.id}`} />
                  </div>

                  <div className="task-info">
                    <div className="task-header">
                      <span className="task-icon">{getTaskIcon(task.category)}</span>
                      <h3>{task.title}</h3>
                      <span
                        className="priority-badge"
                        style={{ backgroundColor: getPriorityColor(task.priority) }}
                      >
                        {task.priority}
                      </span>
                    </div>
                    <div className="task-meta">
                      <span className="task-category">{task.category}</span>
                      <span className="task-time">⏰ {task.dueTime}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="timeline-section">
          <div className="section-header">
            <h2>Today's Schedule</h2>
            <span className="event-count">{upcomingEvents.length} events</span>
          </div>

          <div className="timeline">
            {upcomingEvents.length === 0 ? (
              <div className="empty-state">
                <p>No meetings scheduled</p>
              </div>
            ) : (
              upcomingEvents.map(event => (
                <div key={event.id} className="timeline-item">
                  <div className="timeline-time">{event.time}</div>
                  <div className="timeline-event">
                    <h3>{event.title}</h3>
                    <div className="event-details">
                      <span>📍 {event.location}</span>
                      <span>👥 {event.attendees} attending</span>
                      <span>⏱️ {event.duration} min</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="daily-summary">
            <h3>Daily Summary</h3>
            <div className="summary-stats">
              <div className="stat">
                <span className="stat-label">Total Tasks</span>
                <span className="stat-value">{todayTasks.length}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Completed</span>
                <span className="stat-value">
                  {todayTasks.filter(t => t.status === 'completed').length}
                </span>
              </div>
              <div className="stat">
                <span className="stat-label">In Progress</span>
                <span className="stat-value">
                  {todayTasks.filter(t => t.status === 'in_progress').length}
                </span>
              </div>
            </div>

            <div className="focus-tips">
              <p>💡 <strong>Pro tip:</strong> Focus on 1-3 high-priority tasks today.</p>
              <p>⏰ <strong>Time management:</strong> Block time between meetings for focused work.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyDayPage;
