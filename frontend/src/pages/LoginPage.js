import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/LoginPage.css';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selfie, setSelfie] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const { login } = useAuth();
  const navigate = useNavigate();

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

    if (!selfie) {
      setError('Please submit a selfie to continue');
      return;
    }

    setLoading(true);

    try {
      await login(email, password, selfie);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Namibia Technology Solutions</h1>
        <h2>Secure Login with Biometric Verification</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@nts.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <div className="form-group selfie-section">
            <label>📸 Biometric Verification (Required)</label>
            <p className="selfie-hint">Submit a clear selfie from your device to verify your identity</p>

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

          {error && <div className="error-message">{error}</div>}

          <button type="submit" disabled={loading || !selfie} className="login-button">
            {loading ? 'Verifying...' : '🔐 Login & Verify'}
          </button>
        </form>

        <div className="security-info">
          <p><strong>🔒 Security Notice:</strong></p>
          <p>Your selfie is used for biometric verification only and encrypted on our servers.</p>
        </div>

        <div className="test-credentials">
          <p><strong>Test Credentials:</strong></p>
          <p>Admin: admin@nts.com / admin123</p>
          <p>Employee: john@nts.com / password123</p>
        </div>
      </div>
    </div>
  );
}
