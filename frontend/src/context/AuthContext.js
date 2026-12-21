import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      verifyToken(token);
    } else {
      setLoading(false);
    }
  }, []);

  const verifyToken = async (token) => {
    try {
      const response = await axios.get('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(response.data);
      setError(null);
    } catch (err) {
      localStorage.removeItem('authToken');
      setUser(null);
      setError('Token verification failed');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password, selfieImage = null) => {
    try {
      setLoading(true);

      if (!selfieImage) {
        throw new Error('Selfie verification is required');
      }

      const response = await axios.post('/api/auth/login', {
        email,
        password,
        selfie: selfieImage
      });
      const { token, user: userData } = response.data;

      localStorage.setItem('authToken', token);
      setUser(userData);
      setError(null);
      return userData;
    } catch (err) {
      const message = err.response?.data?.error || 'Login failed';
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const register = async (email, password, firstName, lastName, department) => {
    try {
      setLoading(true);
      const response = await axios.post('/api/auth/register', {
        email,
        password,
        firstName,
        lastName,
        department
      });
      const { token, user: userData } = response.data;
      
      localStorage.setItem('authToken', token);
      setUser(userData);
      setError(null);
      return userData;
    } catch (err) {
      const message = err.response?.data?.error || 'Registration failed';
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    setUser(null);
    setError(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
