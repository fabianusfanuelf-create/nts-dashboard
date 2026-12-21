const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { verifyToken, requireRole } = require('../middleware/auth');

// Create a new project
router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { name, description, clientId, startDate, endDate, budget, priority } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Project name is required' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO projects
       (name, description, project_manager_id, client_id, start_date, end_date, budget, priority, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       RETURNING id, uuid, name, status, start_date, end_date, budget, priority`,
      [name, description, req.user.id, clientId, startDate, endDate, budget, priority || 'medium']
    );

    const project = result.rows[0];
    res.json({ success: true, project });
  } catch (error) {
    console.error('Error creating project:', error);
    res.status(500).json({ error: 'Failed to create project' });
  }
});

// Get all projects with filters
router.get('/', verifyToken, async (req, res) => {
  try {
    const status = req.query.status;
    const clientId = req.query.clientId;

    let query = `
      SELECT id, uuid, name, description, status, project_manager_id, client_id,
             start_date, end_date, budget, progress_percentage, priority, created_at
      FROM projects
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      query += ` AND status = $${params.length + 1}`;
      params.push(status);
    }

    if (clientId) {
      query += ` AND client_id = $${params.length + 1}`;
      params.push(clientId);
    }

    query += ` ORDER BY created_at DESC LIMIT 50`;

    const result = await pool.query(query, params);
    res.json({ count: result.rows.length, projects: result.rows });
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

// Get project by ID
router.get('/:projectId', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM projects WHERE id = $1`,
      [req.params.projectId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Get project team
    const team = await pool.query(
      `SELECT u.id, u.email, u.first_name, u.last_name, pta.role
       FROM project_team_assignments pta
       JOIN users u ON pta.user_id = u.id
       WHERE pta.project_id = $1 AND pta.removed_date IS NULL`,
      [req.params.projectId]
    );

    // Get milestones
    const milestones = await pool.query(
      `SELECT * FROM project_milestones WHERE project_id = $1 ORDER BY due_date ASC`,
      [req.params.projectId]
    );

    res.json({
      project: result.rows[0],
      team: team.rows,
      milestones: milestones.rows
    });
  } catch (error) {
    console.error('Error fetching project:', error);
    res.status(500).json({ error: 'Failed to fetch project' });
  }
});

// Update project
router.patch('/:projectId', verifyToken, requireRole('admin'), async (req, res) => {
  const { name, description, status, budget, progressPercentage } = req.body;

  try {
    const result = await pool.query(
      `UPDATE projects
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           status = COALESCE($3, status),
           budget = COALESCE($4, budget),
           progress_percentage = COALESCE($5, progress_percentage),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
       RETURNING id, name, status, budget, progress_percentage`,
      [name, description, status, budget, progressPercentage, req.params.projectId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json({ success: true, project: result.rows[0] });
  } catch (error) {
    console.error('Error updating project:', error);
    res.status(500).json({ error: 'Failed to update project' });
  }
});

// Add team member to project
router.post('/:projectId/team', verifyToken, requireRole('admin'), async (req, res) => {
  const { userId, role } = req.body;

  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }

  try {
    await pool.query(
      `INSERT INTO project_team_assignments (project_id, user_id, role, assigned_date)
       VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
       ON CONFLICT DO NOTHING`,
      [req.params.projectId, userId, role || 'Team Member']
    );

    res.json({ success: true, message: 'Team member added' });
  } catch (error) {
    console.error('Error adding team member:', error);
    res.status(500).json({ error: 'Failed to add team member' });
  }
});

// Add project milestone
router.post('/:projectId/milestones', verifyToken, async (req, res) => {
  const { title, description, dueDate } = req.body;

  if (!title || !dueDate) {
    return res.status(400).json({ error: 'Title and due date are required' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO project_milestones (project_id, title, description, due_date, status, created_at)
       VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)
       RETURNING id, title, due_date, status`,
      [req.params.projectId, title, description, dueDate, 'pending']
    );

    res.json({ success: true, milestone: result.rows[0] });
  } catch (error) {
    console.error('Error adding milestone:', error);
    res.status(500).json({ error: 'Failed to add milestone' });
  }
});

module.exports = router;
