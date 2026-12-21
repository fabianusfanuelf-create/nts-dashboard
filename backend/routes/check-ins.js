const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { verifyToken } = require('../middleware/auth');

const OFFICE_LOCATION = {
  latitude: -22.5597,
  longitude: 17.0832,
  name: 'NTS Office'
};
const VERIFICATION_RADIUS_METERS = 200;

// Haversine formula to calculate distance between coordinates
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000; // Earth's radius in meters
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Check-in endpoint
router.post('/check-in', verifyToken, async (req, res) => {
  const { checkInType, latitude, longitude, photoUrl } = req.body;

  if (!['office', 'field', 'home'].includes(checkInType)) {
    return res.status(400).json({ error: 'Invalid check-in type' });
  }

  const userId = req.user.id;

  try {
    // Verify office location if checking in as office
    let locationVerified = false;
    let verificationDistance = null;
    let attemptReason = null;

    if (checkInType === 'office') {
      if (!latitude || !longitude) {
        return res.status(400).json({ error: 'GPS coordinates required for office check-in' });
      }

      verificationDistance = calculateDistance(
        OFFICE_LOCATION.latitude,
        OFFICE_LOCATION.longitude,
        latitude,
        longitude
      );

      locationVerified = verificationDistance <= VERIFICATION_RADIUS_METERS;

      if (!locationVerified) {
        // Log failed check-in attempt
        await pool.query(
          `INSERT INTO check_in_attempts
           (user_id, attempted_check_in_type, latitude, longitude, distance_from_office, reason_failed, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)`,
          [userId, checkInType, latitude, longitude, verificationDistance, 'User not within office radius']
        );

        return res.status(403).json({
          error: 'Location verification failed',
          message: `You are ${Math.round(verificationDistance)}m from the office. Office check-in requires being within ${VERIFICATION_RADIUS_METERS}m.`,
          distance: Math.round(verificationDistance)
        });
      }
    }

    // Create check-in record
    const checkInResult = await pool.query(
      `INSERT INTO check_ins
       (user_id, check_in_type, latitude, longitude, location_verified, verification_distance_meters, photo_url, check_in_time, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       RETURNING id, uuid, check_in_type, location_verified, check_in_time`,
      [userId, checkInType, latitude, longitude, locationVerified, verificationDistance, photoUrl]
    );

    const checkIn = checkInResult.rows[0];

    res.json({
      success: true,
      checkIn: {
        id: checkIn.id,
        uuid: checkIn.uuid,
        checkInType: checkIn.check_in_type,
        locationVerified: checkIn.location_verified,
        checkInTime: checkIn.check_in_time
      },
      message: `${checkInType.charAt(0).toUpperCase() + checkInType.slice(1)} check-in successful`
    });
  } catch (error) {
    console.error('Check-in error:', error);
    res.status(500).json({ error: 'Failed to process check-in' });
  }
});

// Get today's check-in for user
router.get('/today', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, uuid, check_in_type, location_verified, check_in_time, photo_url
       FROM check_ins
       WHERE user_id = $1 AND DATE(check_in_time) = CURRENT_DATE
       ORDER BY check_in_time DESC
       LIMIT 1`,
      [req.user.id]
    );

    res.json({
      hasCheckedIn: result.rows.length > 0,
      checkIn: result.rows[0] || null
    });
  } catch (error) {
    console.error('Error fetching today\'s check-in:', error);
    res.status(500).json({ error: 'Failed to fetch check-in status' });
  }
});

// Get check-in history
router.get('/history', verifyToken, async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const userId = isAdmin ? req.query.userId || req.user.id : req.user.id;

    const result = await pool.query(
      `SELECT id, uuid, check_in_type, location_verified, check_in_time, photo_url
       FROM check_ins
       WHERE user_id = $1
       ORDER BY check_in_time DESC
       LIMIT 30`,
      [userId]
    );

    res.json({
      count: result.rows.length,
      checkIns: result.rows
    });
  } catch (error) {
    console.error('Error fetching check-in history:', error);
    res.status(500).json({ error: 'Failed to fetch check-in history' });
  }
});

// Get failed check-in attempts (admin only)
router.get('/failed-attempts', verifyToken, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  try {
    const result = await pool.query(
      `SELECT ca.id, ca.uuid, u.email, ca.attempted_check_in_type, ca.distance_from_office, ca.reason_failed, ca.created_at
       FROM check_in_attempts ca
       JOIN users u ON ca.user_id = u.id
       ORDER BY ca.created_at DESC
       LIMIT 100`
    );

    res.json({
      count: result.rows.length,
      failedAttempts: result.rows
    });
  } catch (error) {
    console.error('Error fetching failed attempts:', error);
    res.status(500).json({ error: 'Failed to fetch failed check-in attempts' });
  }
});

module.exports = router;
