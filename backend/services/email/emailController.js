// Email Controller - Handles email API requests with access control

const db = require('../../config/database');

async function getEmails(req, res) {
  try {
    const userId = req.user?.id;
    const isAdmin = req.user?.role === 'admin';

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { limit = 50, offset = 0, search = '', status = 'all' } = req.query;
    let paramIndex = 1;
    const params = [];

    let whereClause = '';
    if (!isAdmin) {
      whereClause = `e.user_id = $${paramIndex}`;
      params.push(userId);
      paramIndex++;
    }

    if (search) {
      const searchParam = `%${search}%`;
      if (whereClause) whereClause += ' AND ';
      whereClause += `(e.subject ILIKE $${paramIndex} OR e.from_email ILIKE $${paramIndex+1} OR e.to_email ILIKE $${paramIndex+2})`;
      params.push(searchParam, searchParam, searchParam);
      paramIndex += 3;
    }

    if (status && status !== 'all') {
      if (whereClause) whereClause += ' AND ';
      whereClause += `e.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    const whereSQL = whereClause ? `WHERE ${whereClause}` : '';
    const countParams = params.slice();

    const countResult = await db.query(
      `SELECT COUNT(*) as total FROM emails e ${whereSQL}`,
      countParams
    );
    const total = parseInt(countResult.rows[0]?.total || 0);

    const limitParam = countParams.length + 1;
    const offsetParam = countParams.length + 2;

    const query = `
      SELECT e.id, e.uuid, e.user_id, e.from_email, e.to_email, e.subject,
             e.priority, e.status, e.category, e.created_at
      FROM emails e
      ${whereSQL}
      ORDER BY e.created_at DESC
      LIMIT $${limitParam} OFFSET $${offsetParam}
    `;

    const result = await db.query(query, [...countParams, parseInt(limit), parseInt(offset)]);
    const emails = result.rows || result;

    res.json({
      emails,
      total,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

  } catch (error) {
    console.error('Error getting emails:', error);
    res.status(500).json({ error: error.message });
  }
}

async function getEmailDetail(req, res) {
  try {
    const userId = req.user?.id;
    const isAdmin = req.user?.role === 'admin';

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const emailId = req.params.id;

    let emailResult;
    if (isAdmin) {
      emailResult = await db.query('SELECT * FROM emails WHERE id = $1', [emailId]);
    } else {
      emailResult = await db.query('SELECT * FROM emails WHERE id = $1 AND user_id = $2', [emailId, userId]);
    }

    const email = emailResult.rows[0];
    if (!email) {
      return res.status(404).json({ error: 'Email not found or access denied' });
    }

    res.json({ email });

  } catch (error) {
    console.error('Error getting email detail:', error);
    res.status(500).json({ error: error.message });
  }
}

async function getEmailStats(req, res) {
  try {
    const userId = req.user?.id;
    const isAdmin = req.user?.role === 'admin';

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    let query;
    let params;

    if (isAdmin) {
      query = `
        SELECT
          COUNT(*)::int as total,
          SUM(CASE WHEN status = 'unread' THEN 1 ELSE 0 END)::int as unread,
          SUM(CASE WHEN priority = 'high' THEN 1 ELSE 0 END)::int as high_priority
        FROM emails
      `;
      params = [];
    } else {
      query = `
        SELECT
          COUNT(*)::int as total,
          SUM(CASE WHEN status = 'unread' THEN 1 ELSE 0 END)::int as unread,
          SUM(CASE WHEN priority = 'high' THEN 1 ELSE 0 END)::int as high_priority
        FROM emails
        WHERE user_id = $1
      `;
      params = [userId];
    }

    const statsResult = await db.query(query, params);
    const stats = statsResult.rows[0];

    res.json({
      total: stats.total || 0,
      unread: stats.unread || 0,
      high_priority: stats.high_priority || 0
    });

  } catch (error) {
    console.error('Error getting email stats:', error);
    res.status(500).json({ error: error.message });
  }
}

async function getUserCompanies(req, res) {
  try {
    res.json({
      companies: [],
      total: 0
    });
  } catch (error) {
    console.error('Error getting companies:', error);
    res.status(500).json({ error: error.message });
  }
}

module.exports = {
  getEmails,
  getEmailDetail,
  getEmailStats,
  getUserCompanies
};
