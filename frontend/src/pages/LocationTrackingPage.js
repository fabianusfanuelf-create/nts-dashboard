import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/LocationTrackingPage.css';

const LocationTrackingPage = () => {
  const [currentLocation, setCurrentLocation] = useState(null);
  const [officePresence, setOfficePresence] = useState(null);
  const [occupancyTrend, setOccupancyTrend] = useState([]);
  const [locationHistory, setLocationHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('presence');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch current office presence
  const fetchOfficePresence = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/locations/office-presence');
      setOfficePresence(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch office presence data');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch occupancy trend
  const fetchOccupancyTrend = async () => {
    try {
      const response = await axios.get('/api/locations/occupancy-trend');
      setOccupancyTrend(response.data);
    } catch (err) {
      console.error('Error fetching occupancy trend:', err);
    }
  };

  // Fetch location history
  const fetchLocationHistory = async () => {
    try {
      const userId = localStorage.getItem('userId'); // Assuming user ID stored in localStorage
      const response = await axios.get(`/api/locations/history/${userId}`);
      setLocationHistory(response.data);
    } catch (err) {
      console.error('Error fetching location history:', err);
    }
  };

  // Get current user location and record it
  const recordCurrentLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude, accuracy } = position.coords;
          setCurrentLocation({
            latitude: latitude.toFixed(6),
            longitude: longitude.toFixed(6),
            accuracy: accuracy.toFixed(2)
          });

          // Send location to backend
          try {
            const response = await axios.post('/api/locations/record-login', {
              latitude,
              longitude,
              accuracy
            });
            console.log('Location recorded:', response.data);
          } catch (err) {
            console.error('Error recording location:', err);
          }
        },
        (error) => {
          setError(`Location error: ${error.message}`);
          console.error('Geolocation error:', error);
        }
      );
    } else {
      setError('Geolocation is not supported by your browser');
    }
  };

  useEffect(() => {
    fetchOfficePresence();
    fetchOccupancyTrend();
    fetchLocationHistory();
    recordCurrentLocation();

    // Refresh office presence every 5 minutes
    const interval = setInterval(fetchOfficePresence, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="location-tracking-container">
      <div className="location-header">
        <h1>🗺️ Location Tracking & Office Presence</h1>
        <p>Monitor employee locations and office occupancy in real-time</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Current Location */}
      {currentLocation && (
        <div className="current-location-card">
          <div className="location-info">
            <h3>Your Current Location</h3>
            <p><strong>Latitude:</strong> {currentLocation.latitude}</p>
            <p><strong>Longitude:</strong> {currentLocation.longitude}</p>
            <p><strong>Accuracy:</strong> ±{currentLocation.accuracy}m</p>
            <button onClick={recordCurrentLocation} className="btn btn-primary">
              Update Location
            </button>
          </div>
        </div>
      )}

      {/* Office Stats */}
      {officePresence && (
        <div className="office-stats-grid">
          <div className="stat-card stat-total">
            <div className="stat-icon">👥</div>
            <div className="stat-value">{officePresence.stats.totalUsers}</div>
            <div className="stat-label">Total Users</div>
          </div>
          <div className="stat-card stat-in-office">
            <div className="stat-icon">🏢</div>
            <div className="stat-value">{officePresence.stats.inOfficeCount}</div>
            <div className="stat-label">In Office</div>
          </div>
          <div className="stat-card stat-remote">
            <div className="stat-icon">💻</div>
            <div className="stat-value">{officePresence.stats.remoteCount}</div>
            <div className="stat-label">Remote</div>
          </div>
          <div className="stat-card stat-percentage">
            <div className="stat-icon">📊</div>
            <div className="stat-value">{officePresence.stats.officePercentage}%</div>
            <div className="stat-label">Office Occupancy</div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="tab-navigation">
        <button
          className={`tab-button ${activeTab === 'presence' ? 'active' : ''}`}
          onClick={() => setActiveTab('presence')}
        >
          Current Presence
        </button>
        <button
          className={`tab-button ${activeTab === 'trend' ? 'active' : ''}`}
          onClick={() => setActiveTab('trend')}
        >
          Occupancy Trend
        </button>
        <button
          className={`tab-button ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          Your History
        </button>
      </div>

      {/* Current Presence Tab */}
      {activeTab === 'presence' && officePresence && (
        <div className="tab-content">
          <div className="presence-section">
            <h3>🏢 In Office ({officePresence.inOffice.length})</h3>
            <div className="user-list">
              {officePresence.inOffice.length > 0 ? (
                officePresence.inOffice.map((user) => (
                  <div key={user.id} className="user-card in-office">
                    <div className="user-info">
                      <h4>{user.first_name} {user.last_name}</h4>
                      <p className="email">{user.email}</p>
                      <p className="department">📍 {user.department}</p>
                      <p className="time">
                        {new Date(user.created_at).toLocaleTimeString()}
                      </p>
                    </div>
                    <div className="status-badge in-office">In Office</div>
                  </div>
                ))
              ) : (
                <p className="empty-message">No one in office</p>
              )}
            </div>
          </div>

          <div className="presence-section">
            <h3>💻 Remote ({officePresence.remote.length})</h3>
            <div className="user-list">
              {officePresence.remote.length > 0 ? (
                officePresence.remote.map((user) => (
                  <div key={user.id} className="user-card remote">
                    <div className="user-info">
                      <h4>{user.first_name} {user.last_name}</h4>
                      <p className="email">{user.email}</p>
                      <p className="department">📍 {user.department}</p>
                      <p className="time">
                        {new Date(user.created_at).toLocaleTimeString()}
                      </p>
                    </div>
                    <div className="status-badge remote">Remote</div>
                  </div>
                ))
              ) : (
                <p className="empty-message">Everyone is in office</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Occupancy Trend Tab */}
      {activeTab === 'trend' && (
        <div className="tab-content">
          <h3>📈 Office Occupancy (Last 30 Days)</h3>
          <div className="trend-table">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Unique Users</th>
                  <th>Office Count</th>
                  <th>Remote Count</th>
                  <th>Office %</th>
                </tr>
              </thead>
              <tbody>
                {occupancyTrend.map((entry, idx) => (
                  <tr key={idx}>
                    <td>{new Date(entry.date).toLocaleDateString()}</td>
                    <td>{entry.unique_users}</td>
                    <td className="office-count">{entry.office_count}</td>
                    <td className="remote-count">{entry.remote_count}</td>
                    <td className="percentage">
                      {((entry.office_count / (entry.office_count + entry.remote_count)) * 100).toFixed(0)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Location History Tab */}
      {activeTab === 'history' && (
        <div className="tab-content">
          <h3>📍 Your Location History</h3>
          <div className="history-list">
            {locationHistory.length > 0 ? (
              locationHistory.slice(0, 20).map((location) => (
                <div key={location.id} className={`history-item ${location.in_office ? 'in-office' : 'remote'}`}>
                  <div className="history-info">
                    <p className="time">
                      {new Date(location.created_at).toLocaleString()}
                    </p>
                    <p className="coordinates">
                      📍 {location.latitude}, {location.longitude}
                    </p>
                    <p className="accuracy">
                      Accuracy: ±{location.accuracy}m
                    </p>
                  </div>
                  <div className={`status-badge ${location.in_office ? 'in-office' : 'remote'}`}>
                    {location.in_office ? 'Office' : 'Remote'}
                  </div>
                </div>
              ))
            ) : (
              <p className="empty-message">No location history</p>
            )}
          </div>
        </div>
      )}

      {/* Geofence Information */}
      <div className="geofence-info-card">
        <h3>🎯 Office Geofence</h3>
        <p><strong>Location:</strong> Windhoek, Namibia</p>
        <p><strong>Radius:</strong> 2km</p>
        <p><strong>Auto-Detection:</strong> Enabled when logging in</p>
      </div>
    </div>
  );
};

export default LocationTrackingPage;
