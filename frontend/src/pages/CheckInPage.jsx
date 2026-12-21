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
  const fileInputRef = useRef(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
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

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setSelfie(event.target.result);
        setPhotoPreview(event.target.result);
      };
      reader.readAsDataURL(file);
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

    // Validation
    if (!location) {
      setError('Please select your work location');
      return;
    }

    if ((location === 'field' || location === 'home') && !reason.trim()) {
      setError('Please provide a reason for working from ' + location);
      return;
    }

    if (!selfie) {
      setError('Please submit a selfie to check in');
      return;
    }

    setLoading(true);

    try {
      // Send check-in data to backend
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
      
      // Reset form after 2 seconds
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

  return (
    <div className="checkin-container">
      <div className="checkin-card">
        <h1>🕐 Daily Check-In</h1>
        <p className="checkin-subtitle">Record your attendance and location</p>

        <form onSubmit={handleSubmit}>
          {/* Location Selection */}
          <div className="form-group">
            <label>📍 Where are you working from?</label>
            <div className="location-options">
              <button
                type="button"
                className={`location-btn ${location === 'office' ? 'active' : ''}`}
                onClick={() => setLocation('office')}
              >
                🏢 Office
                <small>Hidas Centre, Office 310, Klein Windhoek</small>
              </button>
              <button
                type="button"
                className={`location-btn ${location === 'field' ? 'active' : ''}`}
                onClick={() => setLocation('field')}
              >
                🌍 Field
                <small>At a client, supplier or work site</small>
              </button>
              <button
                type="button"
                className={`location-btn ${location === 'home' ? 'active' : ''}`}
                onClick={() => setLocation('home')}
              >
                🏠 Home
                <small>Working remotely from home</small>
              </button>
            </div>
          </div>

          {/* Conditional Reason Field */}
          {isReasonRequired && (
            <div className="form-group reason-section">
              <label htmlFor="reason">
                📝 Reason for working from {location}
                <span className="required"> *Required</span>
              </label>
              <textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={`Tell us why you're working from ${location} today...`}
                rows="3"
                required={isReasonRequired}
              />
              <small className="char-count">{reason.length}/500 characters</small>
            </div>
          )}

          {/* Biometric Verification */}
          <div className="form-group selfie-section">
            <label>📸 Biometric Verification <span className="required">*Required</span></label>
            <p className="selfie-hint">Submit a clear selfie to verify your identity and time</p>

            {!photoPreview ? (
              <div className="camera-container">
                {!cameraActive ? (
                  <div className="camera-placeholder">
                    <div className="placeholder-icon">📷</div>
                    <p>Click below to capture your selfie</p>
                  </div>
                ) : (
                  <video ref={videoRef} autoPlay playsInline className="camera-video" />
                )}
                <canvas ref={canvasRef} style={{ display: 'none' }} width="1280" height="720" />
              </div>
            ) : (
              <div className="photo-preview-container">
                <img src={photoPreview} alt="Selfie preview" className="photo-preview" />
                <p className="verified-badge">✅ Selfie captured</p>
              </div>
            )}

            <div className="camera-buttons">
              {!cameraActive && !photoPreview && (
                <button type="button" onClick={startCamera} className="camera-button">
                  🎥 Start Camera
                </button>
              )}
              {cameraActive && (
                <button type="button" onClick={captureSelfie} className="capture-button">
                  📸 Capture Selfie
                </button>
              )}
              {photoPreview && (
                <button type="button" onClick={retakePhoto} className="retake-button">
                  🔄 Retake Photo
                </button>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="upload-button"
              >
                📁 Upload from Device
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                style={{ display: 'none' }}
              />
            </div>
          </div>

          {/* Messages */}
          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || !location || !selfie || isReasonRequired && !reason.trim()}
            className="checkin-button"
          >
            {loading ? '⏳ Checking in...' : '✅ Check In Now'}
          </button>
        </form>

        <div className="security-info">
          <p><strong>🔒 Privacy Notice:</strong></p>
          <p>Your selfie and location are encrypted and used only for attendance tracking. We keep records to monitor team availability and ensure accurate check-ins.</p>
        </div>
      </div>
    </div>
  );
}
