import React, { useState, useRef } from 'react';
import '../styles/CheckIn.css';

export default function CheckInPage() {
  const [location, setLocation] = useState(null);
  const [reason, setReason] = useState('');
  const [selfie, setSelfie] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
        setError('');
      }
    } catch (err) {
      setError('Camera access denied. Please allow camera permissions.');
    }
  };

  const captureSelfie = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
      const imageData = canvasRef.current.toDataURL('image/jpeg');
      setSelfie(imageData);
      setPhotoPreview(imageData);
      stopCamera();
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      setCameraActive(false);
    }
  };

  const retakePhoto = () => {
    setSelfie(null);
    setPhotoPreview('');
    startCamera();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!location) {
      setError('Please select your work location');
      return;
    }

    if ((location === 'field' || location === 'home') && !reason.trim()) {
      setError('Please provide a reason for working from ' + location);
      return;
    }

    if (!selfie) {
      setError('Please capture a selfie to check in');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/attendance/check-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location,
          reason: location !== 'office' ? reason : null,
          selfie,
          timestamp: new Date().toISOString()
        })
      });

      if (!response.ok) {
        throw new Error('Check-in failed');
      }

      setSuccess(`✅ Checked in successfully from ${location}!`);
      
      setTimeout(() => {
        setLocation(null);
        setReason('');
        setSelfie(null);
        setPhotoPreview('');
      }, 2000);
    } catch (err) {
      setError(err.message || 'Check-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isReasonRequired = location === 'field' || location === 'home';

  const locationOptions = [
    { id: 'office', label: 'Office', emoji: '🏢', description: 'Hidas Centre' },
    { id: 'field', label: 'Field', emoji: '🌍', description: 'Client or Site' },
    { id: 'home', label: 'Home', emoji: '🏠', description: 'Working Remotely' }
  ];

  return (
    <div className="checkin-page">
      <div className="checkin-wrapper">
        {/* Header */}
        <div className="checkin-header">
          <h1>Daily Check-In</h1>
          <p className="checkin-subtitle">Record your attendance and location</p>
        </div>

        {/* Error/Success Messages */}
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="checkin-form">
          {/* Location Selection */}
          <div className="form-section">
            <label className="section-label">Where are you working from?</label>
            <div className="location-grid">
              {locationOptions.map(option => (
                <div
                  key={option.id}
                  className={`location-card ${location === option.id ? 'active' : ''}`}
                  onClick={() => setLocation(option.id)}
                >
                  <div className="location-emoji">{option.emoji}</div>
                  <div className="location-label">{option.label}</div>
                  <div className="location-desc">{option.description}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Conditional Reason Field */}
          {isReasonRequired && (
            <div className="form-section reason-section">
              <label htmlFor="reason" className="section-label required">
                Why are you working from {location}?
              </label>
              <textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={`Please explain why you're working from ${location} today...`}
                className="reason-input"
                required={isReasonRequired}
              />
              <small className="char-count">{reason.length}/500 characters</small>
            </div>
          )}

          {/* Camera Section */}
          <div className="form-section camera-section">
            <label className="section-label required">Capture Your Selfie</label>
            <p className="camera-hint">Take a photo from your device camera</p>
            
            {!photoPreview ? (
              <div className="camera-box">
                {!cameraActive ? (
                  <div className="camera-placeholder">
                    <div className="camera-icon">📷</div>
                    <p>Ready to capture</p>
                  </div>
                ) : (
                  <video ref={videoRef} autoPlay playsInline className="camera-video" />
                )}
                <canvas ref={canvasRef} style={{ display: 'none' }} width="1280" height="720" />
              </div>
            ) : (
              <div className="photo-preview-box">
                <img src={photoPreview} alt="Captured selfie" className="photo-preview" />
                <div className="verified-check">✅ Photo captured</div>
              </div>
            )}

            <div className="camera-actions">
              {!cameraActive && !photoPreview && (
                <button type="button" onClick={startCamera} className="btn btn-primary btn-large">
                  📷 Start Camera
                </button>
              )}
              {cameraActive && (
                <button type="button" onClick={captureSelfie} className="btn btn-success btn-large">
                  📸 Capture Photo
                </button>
              )}
              {photoPreview && (
                <button type="button" onClick={retakePhoto} className="btn btn-secondary btn-large">
                  🔄 Retake Photo
                </button>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || !location || !selfie || (isReasonRequired && !reason.trim())}
            className="btn btn-submit btn-large"
          >
            {loading ? '⏳ Checking in...' : '✅ Check In Now'}
          </button>
        </form>

        {/* Footer */}
        <div className="checkin-footer">
          <p className="privacy-text">
            🔒 Your photo and location data are encrypted and secure. Used only for attendance tracking.
          </p>
        </div>
      </div>
    </div>
  );
}
