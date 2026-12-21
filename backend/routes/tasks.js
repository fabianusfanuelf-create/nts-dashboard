const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { verifyToken, requireRole } = require('../middleware/auth');

// Create a new task
router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { title, description, category, priority, dueDate, assignedToUserId } = req.body;

  if (!title || !category || !dueDate) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO tasks
       (user_id, assigned_by, title, description, status, category, priority, due_date, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       RETURNING id, uuid, title, status, category, priority, due_date, created_at`,
      [assignedToUserId, req.user.id, title, description, 'pending', category, priority || 'medium', dueDate]
    );

    const task = result.rows[0];
    res.json({
      success: true,
      task
    });
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// Get tasks for user
router.get('/', verifyToken, async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const userId = isAdmin ? req.query.userId || req.user.id : req.user.id;
    const status = req.query.status;
    const category = req.query.category;

    let query = `
      SELECT id, uuid, title, description, status, category, priority, due_date, completed_at, created_at
      FROM tasks
      WHERE user_id = $1
    `;
    const params = [userId];

    if (status) {
      query += ` AND status = $${params.length + 1}`;
      params.push(status);
    }

    if (category) {
      query += ` AND category = $${params.length + 1}`;
      params.push(category);
    }

    query += ` ORDER BY due_date ASC`;

    const result = await pool.query(query, params);

    // Categorize tasks
    const tasks = result.rows;
    const tasksByCategory = {};

    tasks.forEach(task => {
      if (!tasksByCategory[task.category]) {
        tasksByCategory[task.category] = [];
      }
      tasksByCategory[task.category].push(task);
    });

    res.json({
      count: tasks.length,
      tasks,
      byCategory: tasksByCategory,
      stats: {
        pending: tasks.filter(t => t.status === 'pending').length,
        inProgress: tasks.filter(t => t.status === 'in_progress').length,
        overdue: tasks.filter(t => t.status === 'overdue').length,
        completed: tasks.filter(t => t.status === 'completed').length
      }
    });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// Get dashboard task summary
router.get('/dashboard/summary', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // Your tasks
    const yourTasks = await pool.query(
      `SELECT COUNT(*) as count FROM tasks WHERE user_id = $1 AND status IN ('pending', 'in_progress')`,
      [userId]
    );

    // Team tasks you oversee (admin view)
    const teamTasks = await pool.query(
      `SELECT COUNT(*) as count FROM tasks WHERE assigned_by = $1 AND status IN ('pending', 'in_progress')`,
      [userId]
    );

    // Due soon (48h)
    const dueIn48h = await pool.query(
      `SELECT COUNT(*) as count FROM tasks
       WHERE user_id = $1
       AND status IN ('pending', 'in_progress')
       AND due_date BETWEEN NOW() AND NOW() + INTERVAL '2 days'`,
      [userId]
    );

    // Overdue
    const overdue = await pool.query(
      `SELECT COUNT(*) as count FROM tasks
       WHERE user_id = $1
       AND status = 'overdue'`,
      [userId]
    );

    // Away indicators
    const away = await pool.query(
      `SELECT COUNT(*) as count FROM tasks
       WHERE user_id = $1
       AND status = 'pending'
       AND assigned_by != $1`,
      [userId]
    );

    res.json({
      yourTasks: parseInt(yourTasks.rows[0].count),
      teamTasks: parseInt(teamTasks.rows[0].count),
      dueIn48h: parseInt(dueIn48h.rows[0].count),
      overdue: parseInt(overdue.rows[0].count),
      away: parseInt(away.rows[0].count)
    });
  } catch (error) {
    console.error('Error fetching task summary:', error);
    res.status(500).json({ error: 'Failed to fetch task summary' });
  }
});

// Update task status
router.patch('/:taskId/status', verifyToken, async (req, res) => {
  const { status } = req.body;
  const taskId = req.params.taskId;

  if (!['pending', 'in_progress', 'overdue', 'completed'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  try {
    const completedAt = status === 'completed' ? 'CURRENT_TIMESTAMP' : 'NULL';

    const result = await pool.query(
      `UPDATE tasks
       SET status = $1, completed_at = ${status === 'completed' ? 'CURRENT_TIMESTAMP' : 'completed_at'}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2 AND (user_id = $3 OR assigned_by = $3)
       RETURNING id, uuid, status, completed_at, updated_at`,
      [status, taskId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found or access denied' });
    }

    res.json({
      success: true,
      task: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

module.exports = router;
