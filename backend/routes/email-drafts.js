// Email Drafts API Routes
// Routes for creating and managing email DRAFTS ONLY
// IMPORTANT: These routes do NOT send emails - they only create draft records
// Email sending requires manual action by authorized personnel outside this system

const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { verifyToken, requireRole } = require('../middleware/auth');

// All routes require authentication
router.use(verifyToken);

/**
 * POST /api/email-drafts
 * Create a new email DRAFT (does NOT send)
 * Request body: { to, cc, bcc, subject, body, tender_id, invoice_id }
 *
 * SECURITY:
 * - Only creates draft records in database
 * - No email is actually sent
 * - User must manually send through email client
 */
router.post('/', async (req, res) => {
  try {
    const { to, cc, bcc, subject, body, tender_id, invoice_id } = req.body;

    // Validation
    if (!to || !subject || !body) {
      return res.status(400).json({
        error: 'Missing required fields: to, subject, body'
      });
    }

    // Insert draft into database
    const result = await pool.query(
      `INSERT INTO email_drafts
       (user_id, recipient_to, recipient_cc, recipient_bcc, subject, body,
        tender_id, invoice_id, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
       RETURNING id, user_id, recipient_to, subject, created_at, status`,
      [req.user.id, to, cc || null, bcc || null, subject, body,
       tender_id || null, invoice_id || null, 'draft']
    );

    res.status(201).json({
      message: 'Email draft created successfully',
      draft: result.rows[0],
      note: 'This is a DRAFT ONLY. No email has been sent. User must send manually from email client.'
    });
  } catch (error) {
    console.error('Error creating email draft:', error);
    res.status(500).json({ error: 'Failed to create email draft' });
  }
});

/**
 * GET /api/email-drafts
 * Get list of email drafts for authenticated user
 * Query params: limit=20, offset=0
 */
router.get('/', async (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT id, recipient_to, recipient_cc, recipient_bcc, subject,
              body, tender_id, invoice_id, status, created_at
       FROM email_drafts
       WHERE user_id = $1 AND status = 'draft'
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, parseInt(limit), parseInt(offset)]
    );

    res.json({
      drafts: result.rows,
      message: 'All drafts are stored locally and have NOT been sent'
    });
  } catch (error) {
    console.error('Error fetching email drafts:', error);
    res.status(500).json({ error: 'Failed to fetch email drafts' });
  }
});

/**
 * GET /api/email-drafts/:id
 * Get a specific email draft
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT * FROM email_drafts
       WHERE id = $1 AND user_id = $2 AND status = 'draft'`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Draft not found' });
    }

    res.json({
      draft: result.rows[0],
      message: 'This is a DRAFT. Copy text to your email client to send.'
    });
  } catch (error) {
    console.error('Error fetching email draft:', error);
    res.status(500).json({ error: 'Failed to fetch email draft' });
  }
});

/**
 * DELETE /api/email-drafts/:id
 * Delete an email draft (never sent)
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const result = await pool.query(
      `DELETE FROM email_drafts
       WHERE id = $1 AND user_id = $2 AND status = 'draft'
       RETURNING id`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Draft not found' });
    }

    res.json({ message: 'Email draft deleted' });
  } catch (error) {
    console.error('Error deleting email draft:', error);
    res.status(500).json({ error: 'Failed to delete email draft' });
  }
});

/**
 * PUT /api/email-drafts/:id
 * Update an email draft (only if not sent)
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { to, cc, bcc, subject, body } = req.body;
    const userId = req.user.id;

    // Check if draft exists and belongs to user
    const checkResult = await pool.query(
      `SELECT id FROM email_drafts
       WHERE id = $1 AND user_id = $2 AND status = 'draft'`,
      [id, userId]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Draft not found or already sent' });
    }

    // Update draft
    const result = await pool.query(
      `UPDATE email_drafts
       SET recipient_to = COALESCE($1, recipient_to),
           recipient_cc = COALESCE($2, recipient_cc),
           recipient_bcc = COALESCE($3, recipient_bcc),
           subject = COALESCE($4, subject),
           body = COALESCE($5, body),
           updated_at = NOW()
       WHERE id = $6 AND user_id = $7
       RETURNING id, recipient_to, subject, updated_at`,
      [to, cc, bcc, subject, body, id, userId]
    );

    res.json({
      message: 'Email draft updated',
      draft: result.rows[0],
      note: 'Still a draft. No email sent.'
    });
  } catch (error) {
    console.error('Error updating email draft:', error);
    res.status(500).json({ error: 'Failed to update email draft' });
  }
});

/**
 * ⛔ INTENTIONALLY REMOVED: NO SEND ENDPOINT
 * This API does NOT provide email sending functionality
 * Users must manually send emails from their email client
 * This prevents unauthorized email sending if the application is compromised
 */

module.exports = router;
