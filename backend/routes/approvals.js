const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { verifyToken } = require('../middleware/auth');

// Create approval request
router.post('/', verifyToken, async (req, res) => {
  const { approverId, title, description, relatedEntityType, relatedEntityId, priority, dueDate } = req.body;

  if (!approverId || !title) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO approvals
       (requester_id, approver_id, title, description, related_entity_type, related_entity_id, status, priority, due_date, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       RETURNING id, uuid, title, status, priority, created_at`,
      [req.user.id, approverId, title, description, relatedEntityType, relatedEntityId, 'pending', priority || 'medium', dueDate]
    );

    const approval = result.rows[0];
    res.json({
      success: true,
      approval
    });
  } catch (error) {
    console.error('Error creating approval:', error);
    res.status(500).json({ error: 'Failed to create approval request' });
  }
});

// Get pending approvals for user
router.get('/pending', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT a.id, a.uuid, a.requester_id, u.email as requester_email, a.title, a.description,
              a.related_entity_type, a.related_entity_id, a.status, a.priority, a.due_date, a.created_at
       FROM approvals a
       JOIN users u ON a.requester_id = u.id
       WHERE a.approver_id = $1 AND a.status IN ('pending', 'in_review')
       ORDER BY a.priority DESC, a.created_at ASC`,
      [userId]
    );

    res.json({
      count: result.rows.length,
      approvals: result.rows
    });
  } catch (error) {
    console.error('Error fetching pending approvals:', error);
    res.status(500).json({ error: 'Failed to fetch pending approvals' });
  }
});

// Get all approvals for user (pending, approved, rejected)
router.get('/', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const status = req.query.status;
    const role = req.query.role; // 'approver' or 'requester'

    let query = `
      SELECT a.id, a.uuid, a.requester_id, a.approver_id,
             ur.email as requester_email, ua.email as approver_email,
             a.title, a.description, a.status, a.priority, a.due_date,
             a.approved_at, a.rejected_at, a.approval_notes, a.created_at
      FROM approvals a
      JOIN users ur ON a.requester_id = ur.id
      JOIN users ua ON a.approver_id = ua.id
      WHERE
    `;

    const params = [];

    if (role === 'approver') {
      query += ` a.approver_id = $1`;
      params.push(userId);
    } else if (role === 'requester') {
      query += ` a.requester_id = $1`;
      params.push(userId);
    } else {
      query += ` (a.approver_id = $1 OR a.requester_id = $1)`;
      params.push(userId);
    }

    if (status) {
      query += ` AND a.status = $${params.length + 1}`;
      params.push(status);
    }

    query += ` ORDER BY a.created_at DESC LIMIT 100`;

    const result = await pool.query(query, params);

    res.json({
      count: result.rows.length,
      approvals: result.rows
    });
  } catch (error) {
    console.error('Error fetching approvals:', error);
    res.status(500).json({ error: 'Failed to fetch approvals' });
  }
});

// Approve or reject an approval request
router.patch('/:approvalId', verifyToken, async (req, res) => {
  const { action, notes } = req.body; // action: 'approve' or 'reject'
  const approvalId = req.params.approvalId;

  if (!['approve', 'reject'].includes(action)) {
    return res.status(400).json({ error: 'Invalid action' });
  }

  try {
    const approval = await pool.query(
      `SELECT approver_id, status FROM approvals WHERE id = $1`,
      [approvalId]
    );

    if (approval.rows.length === 0) {
      return res.status(404).json({ error: 'Approval not found' });
    }

    if (approval.rows[0].approver_id !== req.user.id) {
      return res.status(403).json({ error: 'Only the assigned approver can process this approval' });
    }

    const newStatus = action === 'approve' ? 'approved' : 'rejected';
    const timestampField = action === 'approve' ? 'approved_at' : 'rejected_at';

    const result = await pool.query(
      `UPDATE approvals
       SET status = $1, ${timestampField} = CURRENT_TIMESTAMP, approval_notes = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING id, uuid, status, approval_notes, approved_at, rejected_at`,
      [newStatus, notes, approvalId]
    );

    res.json({
      success: true,
      approval: result.rows[0]
    });
  } catch (error) {
    console.error('Error processing approval:', error);
    res.status(500).json({ error: 'Failed to process approval' });
  }
});

// Get approval count summary (for dashboard)
router.get('/dashboard/count', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const pending = await pool.query(
      `SELECT COUNT(*) as count FROM approvals WHERE approver_id = $1 AND status = 'pending'`,
      [userId]
    );

    const inReview = await pool.query(
      `SELECT COUNT(*) as count FROM approvals WHERE approver_id = $1 AND status = 'in_review'`,
      [userId]
    );

    const totalPending = parseInt(pending.rows[0].count) + parseInt(inReview.rows[0].count);

    res.json({
      pendingApprovals: totalPending,
      approvalDetails: {
        pending: parseInt(pending.rows[0].count),
        inReview: parseInt(inReview.rows[0].count)
      }
    });
  } catch (error) {
    console.error('Error fetching approval count:', error);
    res.status(500).json({ error: 'Failed to fetch approval count' });
  }
});

module.exports = router;
