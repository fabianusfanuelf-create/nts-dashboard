const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { verifyToken, requireRole } = require('../middleware/auth');

// Geofence coordinates for office (Namibia Technology Solutions)
const OFFICE_GEOFENCE = {
  latitude: -22.5597,  // Windhoek, Namibia coordinates
  longitude: 17.0832,
  radiusKm: 2  // 2km radius around office
};

// Calculate distance between two coordinates (Haversine formula)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
};

// Check if location is within office geofence
const isInOffice = (latitude, longitude) => {
  const distance = calculateDistance(
    OFFICE_GEOFENCE.latitude,
    OFFICE_GEOFENCE.longitude,
    latitude,
    longitude
  );
  return distance <= OFFICE_GEOFENCE.radiusKm;
};

// Record user location on login
router.post('/record-login', verifyToken, async (req, res) => {
  try {
    const { latitude, longitude, accuracy } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({ error: 'Latitude and longitude required' });
    }

    const inOffice = isInOffice(latitude, longitude);

    const result = await pool.query(
      `INSERT INTO user_locations (user_id, latitude, longitude, accuracy, in_office, location_type, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())
       RETURNING *`,
      [req.user.id, latitude, longitude, accuracy || null, inOffice, 'login']
    );

    res.status(201).json({
      location: result.rows[0],
      inOffice,
      message: inOffice ? 'Welcome to office!' : 'Location recorded (Remote)'
    });
  } catch (error) {
    console.error('Error recording location:', error);
    res.status(500).json({ error: 'Failed to record location' });
  }
});

// Get user's location history
router.get('/history/:userId', verifyToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const isAdmin = req.user.role === 'admin';
    const isOwnData = req.user.id === parseInt(userId);

    // Only admins or the user themselves can see location history
    if (!isAdmin && !isOwnData) {
      return res.status(403).json({ error: 'Cannot view other user locations' });
    }

    const result = await pool.query(
      `SELECT id, latitude, longitude, accuracy, in_office, location_type, created_at
       FROM user_locations
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 100`,
      [userId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching location history:', error);
    res.status(500).json({ error: 'Failed to fetch location history' });
  }
});

// Get current office presence (admin only)
router.get('/office-presence', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT DISTINCT ON (user_id)
         u.id, u.email, u.first_name, u.last_name, u.department,
         ul.latitude, ul.longitude, ul.in_office, ul.created_at
       FROM user_locations ul
       JOIN users u ON ul.user_id = u.id
       WHERE ul.created_at > NOW() - INTERVAL '24 hours'
       ORDER BY user_id, ul.created_at DESC`
    );

    const inOffice = result.rows.filter(r => r.in_office);
    const remote = result.rows.filter(r => !r.in_office);

    res.json({
      timestamp: new Date(),
      inOffice,
      remote,
      stats: {
        totalUsers: result.rows.length,
        inOfficeCount: inOffice.length,
        remoteCount: remote.length,
        officePercentage: ((inOffice.length / result.rows.length) * 100).toFixed(1)
      }
    });
  } catch (error) {
    console.error('Error fetching office presence:', error);
    res.status(500).json({ error: 'Failed to fetch office presence' });
  }
});

// Get office visit statistics (admin only)
router.get('/visit-stats/:userId', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const { userId } = req.params;
    const { days = 30 } = req.query;

    const result = await pool.query(
      `SELECT
         COUNT(*) as total_visits,
         COUNT(CASE WHEN in_office = true THEN 1 END) as office_visits,
         COUNT(CASE WHEN in_office = false THEN 1 END) as remote_logins,
         DATE(created_at) as visit_date,
         MAX(created_at) as last_location_update
       FROM user_locations
       WHERE user_id = $1
         AND created_at > NOW() - INTERVAL '1 day' * $2
       GROUP BY DATE(created_at)
       ORDER BY visit_date DESC`,
      [userId, days]
    );

    res.json({
      userId,
      period: `${days} days`,
      visits: result.rows,
      summary: {
        totalVisits: result.rows.reduce((sum, r) => sum + parseInt(r.total_visits), 0),
        officeVisits: result.rows.reduce((sum, r) => sum + parseInt(r.office_visits), 0),
        remoteLogins: result.rows.reduce((sum, r) => sum + parseInt(r.remote_logins), 0)
      }
    });
  } catch (error) {
    console.error('Error fetching visit stats:', error);
    res.status(500).json({ error: 'Failed to fetch visit statistics' });
  }
});

// Get heatmap data for office locations (admin only)
router.get('/heatmap', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT latitude, longitude, COUNT(*) as frequency
       FROM user_locations
       WHERE in_office = true
         AND created_at > NOW() - INTERVAL '30 days'
       GROUP BY latitude, longitude
       ORDER BY frequency DESC`
    );

    res.json({
      officeGeofence: OFFICE_GEOFENCE,
      heatmapData: result.rows
    });
  } catch (error) {
    console.error('Error fetching heatmap data:', error);
    res.status(500).json({ error: 'Failed to fetch heatmap data' });
  }
});

// Get daily office occupancy trend
router.get('/occupancy-trend', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         DATE(created_at) as date,
         COUNT(DISTINCT user_id) as unique_users,
         COUNT(CASE WHEN in_office = true THEN 1 END) as office_count,
         COUNT(CASE WHEN in_office = false THEN 1 END) as remote_count
       FROM user_locations
       WHERE created_at > NOW() - INTERVAL '30 days'
       GROUP BY DATE(created_at)
       ORDER BY date DESC`
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching occupancy trend:', error);
    res.status(500).json({ error: 'Failed to fetch occupancy trend' });
  }
});

module.exports = router;
