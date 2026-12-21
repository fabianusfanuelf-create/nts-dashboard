const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { verifyToken } = require('../middleware/auth');

// Get all tenders (protected)
router.get('/', verifyToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM tenders ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching tenders:', error);
    res.status(500).json({ error: 'Failed to fetch tenders' });
  }
});

// Get single tender
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM tenders WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Tender not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching tender:', error);
    res.status(500).json({ error: 'Failed to fetch tender' });
  }
});

// Create tender
router.post('/', verifyToken, async (req, res) => {
  try {
    const { title, company_name, due_date, complexity, needs_samples, status } = req.body;
    const result = await pool.query(
      'INSERT INTO tenders (title, company_name, due_date, complexity, needs_samples, status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [title, company_name, due_date, complexity, needs_samples, status || 'active']
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating tender:', error);
    res.status(500).json({ error: 'Failed to create tender' });
  }
});

module.exports = router;
