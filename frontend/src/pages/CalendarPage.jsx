import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/CalendarPage.css';

const CalendarPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [showEventForm, setShowEventForm] = useState(false);

  useEffect(() => {
    fetchEvents();
  }, [currentMonth]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      // This endpoint would need to be created in the backend
      const response = await axios.get('/api/calendar/events', {
        params: {
          month: currentMonth.getMonth() + 1,
          year: currentMonth.getFullYear()
        },
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setEvents(response.data.events || []);
    } catch (error) {
      console.error('Error fetching events:', error);
      // Show mock data for demo
      setEvents(generateMockEvents());
    } finally {
      setLoading(false);
    }
  };

  const generateMockEvents = () => [
    {
      id: 1,
      title: 'Team Standup',
      date: new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 5),
      time: '10:00 AM',
      duration: 30,
      attendees: 5,
      type: 'meeting'
    },
    {
      id: 2,
      title: 'Client Meeting - NTS Dashboard',
      date: new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 10),
      time: '2:00 PM',
      duration: 60,
      attendees: 3,
      type: 'meeting'
    },
    {
      id: 3,
      title: 'Phase 1 Review',
      date: new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 15),
      time: '3:30 PM',
      duration: 45,
      attendees: 2,
      type: 'review'
    },
    {
      id: 4,
      title: 'Sprint Planning',
      date: new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 20),
      time: '9:00 AM',
      duration: 90,
      attendees: 8,
      type: 'planning'
    }
  ];

  const getDaysInMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const getFirstDayOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));

  const getEventsForDate = (date) => {
    return events.filter(event =>
      event.date.getDate() === date &&
      event.date.getMonth() === currentMonth.getMonth() &&
      event.date.getFullYear() === currentMonth.getFullYear()
    );
  };

  const handleDateClick = (date) => {
    setSelectedDate(date);
  };

  const monthName = currentMonth.toLocaleString('default', { month: 'long' });
  const year = currentMonth.getFullYear();
  const daysInMonth = getDaysInMonth(currentMonth);
  const firstDay = getFirstDayOfMonth(currentMonth);
  const days = [];

  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }

  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const selectedDateEvents = selectedDate ? getEventsForDate(selectedDate) : [];

  return (
    <div className="calendar-page">
      <div className="calendar-header">
        <h1>Calendar</h1>
        <div className="calendar-controls">
          <button onClick={prevMonth}>← Previous</button>
          <h2>{monthName} {year}</h2>
          <button onClick={nextMonth}>Next →</button>
        </div>
      </div>

      <div className="calendar-layout">
        <div className="calendar-view">
          {loading ? (
            <div className="loading">Loading calendar...</div>
          ) : (
            <div className="calendar-grid">
              <div className="weekdays">
                <div className="weekday">Sun</div>
                <div className="weekday">Mon</div>
                <div className="weekday">Tue</div>
                <div className="weekday">Wed</div>
                <div className="weekday">Thu</div>
                <div className="weekday">Fri</div>
                <div className="weekday">Sat</div>
              </div>
              <div className="dates">
                {days.map((day, index) => (
                  <div
                    key={index}
                    className={`date-cell ${day ? 'active' : 'empty'} ${
                      selectedDate === day ? 'selected' : ''
                    }`}
                    onClick={() => day && handleDateClick(day)}
                  >
                    {day && (
                      <>
                        <div className="date-number">{day}</div>
                        {getEventsForDate(day).length > 0 && (
                          <div className="event-indicator">
                            {getEventsForDate(day).length} event{getEventsForDate(day).length > 1 ? 's' : ''}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {selectedDate && (
          <div className="event-details">
            <h3>{monthName} {selectedDate}, {year}</h3>
            {selectedDateEvents.length === 0 ? (
              <div className="no-events">
                <p>No events scheduled</p>
                <button className="btn-add-event" onClick={() => setShowEventForm(true)}>
                  + Add Event
                </button>
              </div>
            ) : (
              <div className="events-list">
                {selectedDateEvents.map(event => (
                  <div key={event.id} className={`event-card type-${event.type}`}>
                    <div className="event-time">{event.time}</div>
                    <div className="event-title">{event.title}</div>
                    <div className="event-meta">
                      <span>⏱️ {event.duration} min</span>
                      <span>👥 {event.attendees} attending</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {!selectedDate && (
          <div className="upcoming-events">
            <h3>Upcoming Events</h3>
            {events.length === 0 ? (
              <p>No events scheduled</p>
            ) : (
              <div className="events-list">
                {events.slice(0, 5).map(event => (
                  <div key={event.id} className={`event-card type-${event.type}`}>
                    <div className="event-date">
                      {event.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                    <div className="event-title">{event.title}</div>
                    <div className="event-time">{event.time}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CalendarPage;
