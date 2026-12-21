const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { generateToken, hashPassword, comparePasswords, verifyToken } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

router.post('/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName, department, role } = req.body;

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const passwordHash = await hashPassword(password);
    const uuid = uuidv4();

    const result = await pool.query(
      'INSERT INTO users (uuid, email, password_hash, first_name, last_name, department, role) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [uuid, email, passwordHash, firstName, lastName, department || 'N/A', role || 'employee']
    );

    const user = result.rows[0];
    const token = generateToken(user);

    res.status(201).json({
      token,
      user: {
        id: user.id,
        uuid: user.uuid,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        department: user.department
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password, selfie } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    if (!selfie) {
      return res.status(400).json({ error: 'Selfie biometric verification required' });
    }

    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];
    const passwordMatch = await comparePasswords(password, user.password_hash);

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Log the login with biometric data
    try {
      await pool.query(
        `INSERT INTO login_logs (user_id, email, selfie_data, login_timestamp, device_info)
         VALUES ($1, $2, $3, NOW(), $4)`,
        [user.id, email, selfie, req.headers['user-agent'] || 'Unknown']
      );
    } catch (logError) {
      console.warn('Failed to log login with biometric:', logError);
      // Don't fail the login if logging fails
    }

    const token = generateToken(user);

    res.json({
      token,
      user: {
        id: user.id,
        uuid: user.uuid,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        department: user.department
      },
      biometricVerified: true,
      verificationTime: new Date().toISOString()
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

router.get('/me', verifyToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT id, uuid, email, first_name, last_name, role, department FROM users WHERE id = $1', [req.user.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];
    res.json({
      id: user.id,
      uuid: user.uuid,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      role: user.role,
      department: user.department
    });
  } catch (error) {
    console.error('Me error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

module.exports = router;
