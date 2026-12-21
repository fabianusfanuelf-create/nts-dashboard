import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/CheckIn.css';

const CheckIn = ({ onCheckInComplete }) => {
  const [checkInType, setCheckInType] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [location, setLocation] = useState(null);
  const [checkInStatus, setCheckInStatus] = useState(null);

  // Get today's check-in status on mount
  useEffect(() => {
    fetchCheckInStatus();
  }, []);

  const fetchCheckInStatus = async () => {
    try {
      const response = await axios.get('/api/check-ins/today', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setCheckInStatus(response.data);
    } catch (err) {
      console.error('Error fetching check-in status:', err);
    }
  };

  const getLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
      }
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => reject(error)
      );
    });
  };

  const handleCheckIn = async (type) => {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      let gpsData = null;

      // Get GPS coordinates for office check-in
      if (type === 'office') {
        const coords = await getLocation();
        gpsData = coords;
        setLocation(coords);
      }

      // Make check-in request
      const response = await axios.post('/api/check-ins/check-in',
        {
          checkInType: type,
          latitude: gpsData?.latitude,
          longitude: gpsData?.longitude,
          photoUrl: null
        },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        }
      );

      setSuccess(response.data.message);
      setCheckInType(type);
      fetchCheckInStatus();

      if (onCheckInComplete) {
        onCheckInComplete(response.data.checkIn);
      }

      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.response?.data?.error || 'Check-in failed';
      setError(errorMsg);
      console.error('Check-in error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (checkInStatus?.hasCheckedIn) {
    return (
      <div className="check-in-status checked-in">
        <div className="status-icon">✓</div>
        <h3>You are checked in</h3>
        <p className={`status-label ${checkInStatus.checkIn?.check_in_type}`}>
          {checkInStatus.checkIn?.check_in_type?.charAt(0).toUpperCase() + checkInStatus.checkIn?.check_in_type?.slice(1)} Mode
          {checkInStatus.checkIn?.location_verified && ' ✓ Verified'}
        </p>
        <p className="check-in-time">
          {new Date(checkInStatus.checkIn?.check_in_time).toLocaleTimeString()}
        </p>
      </div>
    );
  }

  return (
    <div className="check-in-container">
      <div className="check-in-header">
        <h2>Where are you working?</h2>
        <p>Confirm your work location to open your day</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="check-in-options">
        <button
          className={`check-in-btn office-btn ${checkInType === 'office' ? 'active' : ''}`}
          onClick={() => handleCheckIn('office')}
          disabled={loading}
        >
          <div className="btn-icon">🏢</div>
          <div className="btn-label">Office</div>
          <div className="btn-desc">Working from NTS Office</div>
        </button>

        <button
          className={`check-in-btn field-btn ${checkInType === 'field' ? 'active' : ''}`}
          onClick={() => handleCheckIn('field')}
          disabled={loading}
        >
          <div className="btn-icon">🌍</div>
          <div className="btn-label">Field</div>
          <div className="btn-desc">At a client or work site</div>
        </button>

        <button
          className={`check-in-btn home-btn ${checkInType === 'home' ? 'active' : ''}`}
          onClick={() => handleCheckIn('home')}
          disabled={loading}
        >
          <div className="btn-icon">🏠</div>
          <div className="btn-label">Home</div>
          <div className="btn-desc">Working from home</div>
        </button>
      </div>

      {location && (
        <div className="location-info">
          <p>📍 Latitude: {location.latitude.toFixed(4)}</p>
          <p>📍 Longitude: {location.longitude.toFixed(4)}</p>
        </div>
      )}

      <div className="check-in-info">
        <p>✓ Office check-in requires GPS verification within 200m of office</p>
        <p>✓ Field and Home modes do not require location tracking</p>
        <p>✓ Check-in takes about 20 seconds</p>
      </div>
    </div>
  );
};

export default CheckIn;
