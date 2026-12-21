const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:3000' }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const pool = require('./config/database');
const authRoutes = require('./routes/auth');
const emailRoutes = require('./routes/emails');
const emailDraftRoutes = require('./routes/email-drafts');
const tenderRoutes = require('./routes/tenders');
const locationRoutes = require('./routes/locations');
const checkInRoutes = require('./routes/check-ins');
const taskRoutes = require('./routes/tasks');
const approvalRoutes = require('./routes/approvals');
const projectRoutes = require('./routes/projects');
const clientRoutes = require('./routes/clients');
const financeRoutes = require('./routes/finance');
const { verifyToken, requireRole } = require('./middleware/auth');
const syncScheduler = require('./services/email/syncScheduler');

// Auth routes (public)
app.use('/api/auth', authRoutes);

// Email routes (protected - with access control)
app.use('/api/emails', emailRoutes);

// Email drafts routes (DRAFT ONLY - no sending capability)
app.use('/api/email-drafts', emailDraftRoutes);

// Tenders routes
app.use('/api/tenders', tenderRoutes);

// Location tracking routes
app.use('/api/locations', locationRoutes);

// Check-in routes (geolocation & work mode tracking)
app.use('/api/check-ins', checkInRoutes);

// Task management routes
app.use('/api/tasks', taskRoutes);

// Approval workflow routes
app.use('/api/approvals', approvalRoutes);

// Phase 3: Operational features
app.use('/api/projects', projectRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/finance', financeRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'API is running', timestamp: new Date().toISOString() });
});

// Protected routes - require authentication
app.get('/api/dashboard/overview', verifyToken, async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const userId = req.user.id;

    // Legacy metrics
    const totalEmployees = await pool.query('SELECT COUNT(*) FROM users WHERE role = $1', ['employee']);

    let pendingEmails;
    if (isAdmin) {
      pendingEmails = await pool.query('SELECT COUNT(*) FROM emails WHERE status = $1', ['unread']);
    } else {
      pendingEmails = await pool.query('SELECT COUNT(*) FROM emails WHERE status = $1 AND user_id = $2', ['unread', req.user.id]);
    }

    const openTenders = await pool.query('SELECT COUNT(*) FROM tenders WHERE status = $1', ['active']);

    let unpaidInvoices;
    if (isAdmin) {
      unpaidInvoices = await pool.query('SELECT COUNT(*), SUM(amount) FROM invoices WHERE status = $1', ['unpaid']);
    } else {
      unpaidInvoices = await pool.query('SELECT COUNT(*), SUM(amount) FROM invoices WHERE status = $1 AND user_id = $2', ['unpaid', req.user.id]);
    }

    // Phase 1 metrics - check-in status
    const todayCheckIn = await pool.query(
      `SELECT check_in_type, location_verified FROM check_ins
       WHERE user_id = $1 AND DATE(check_in_time) = CURRENT_DATE
       ORDER BY check_in_time DESC LIMIT 1`,
      [userId]
    );

    // Phase 1 metrics - pending tasks
    const pendingTasks = await pool.query(
      `SELECT COUNT(*) as count FROM tasks
       WHERE user_id = $1 AND status IN ('pending', 'in_progress')`,
      [userId]
    );

    // Phase 1 metrics - pending approvals
    const pendingApprovals = await pool.query(
      `SELECT COUNT(*) as count FROM approvals
       WHERE approver_id = $1 AND status IN ('pending', 'in_review')`,
      [userId]
    );

    // Phase 1 metrics - overdue tasks
    const overdueTasks = await pool.query(
      `SELECT COUNT(*) as count FROM tasks
       WHERE user_id = $1 AND status = 'overdue'`,
      [userId]
    );

    // Phase 1 metrics - due in 48h
    const dueIn48h = await pool.query(
      `SELECT COUNT(*) as count FROM tasks
       WHERE user_id = $1 AND status IN ('pending', 'in_progress')
       AND due_date BETWEEN NOW() AND NOW() + INTERVAL '2 days'`,
      [userId]
    );

    res.json({
      userRole: req.user.role,
      firstName: req.user.first_name,
      checkInStatus: {
        hasCheckedIn: todayCheckIn.rows.length > 0,
        checkInType: todayCheckIn.rows[0]?.check_in_type || null,
        locationVerified: todayCheckIn.rows[0]?.location_verified || false
      },
      commandCentre: {
        pendingApprovals: parseInt(pendingApprovals.rows[0].count),
        pendingTasks: parseInt(pendingTasks.rows[0].count),
        overdueTasks: parseInt(overdueTasks.rows[0].count),
        dueIn48h: parseInt(dueIn48h.rows[0].count)
      },
      legacy: {
        totalEmployees: parseInt(totalEmployees.rows[0].count),
        pendingEmails: parseInt(pendingEmails.rows[0].count),
        openTenders: parseInt(openTenders.rows[0].count),
        unpaidInvoices: {
          count: parseInt(unpaidInvoices.rows[0].count),
          totalAmount: parseFloat(unpaidInvoices.rows[0].sum) || 0
        }
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard overview:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard overview' });
  }
});

// Note: Email endpoints are now handled by emailRoutes with production email sync
// See routes/emails.js for the new email API endpoints

app.get('/api/tenders', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, uuid, title, company_name, due_date, complexity, status 
      FROM tenders 
      WHERE status = 'active'
      ORDER BY due_date ASC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching tenders:', error);
    res.status(500).json({ error: 'Failed to fetch tenders' });
  }
});

app.get('/api/invoices', verifyToken, async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    
    const query = isAdmin
      ? 'SELECT id, uuid, invoice_number, client_name, amount, status, due_date FROM invoices ORDER BY created_at DESC LIMIT 20'
      : 'SELECT id, uuid, invoice_number, client_name, amount, status, due_date FROM invoices WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20';
    
    const params = isAdmin ? [] : [req.user.id];
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching invoices:', error);
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

app.get('/api/invoices/stats', verifyToken, async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const userFilter = isAdmin ? '' : ' WHERE user_id = $1';
    const params = isAdmin ? [] : [req.user.id];

    const totalInvoiced = await pool.query('SELECT SUM(amount) FROM invoices WHERE EXTRACT(DAY FROM (CURRENT_DATE - issued_date)) <= 30' + userFilter, params);
    const outstanding = await pool.query('SELECT SUM(amount) FROM invoices WHERE status = $1' + userFilter, isAdmin ? ['unpaid'] : ['unpaid', ...params]);
    const pendingQuotes = await pool.query('SELECT COUNT(*) FROM quotes WHERE status = $1', ['pending']);

    res.json({
      totalInvoiced30Days: parseFloat(totalInvoiced.rows[0].sum) || 0,
      outstandingAmount: parseFloat(outstanding.rows[0].sum) || 0,
      pendingQuotes: parseInt(pendingQuotes.rows[0].count)
    });
  } catch (error) {
    console.error('Error fetching invoice stats:', error);
    res.status(500).json({ error: 'Failed to fetch invoice statistics' });
  }
});

app.get('/api/employees', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, uuid, email, first_name, last_name, department, role 
      FROM users 
      WHERE role = 'employee' AND is_active = true
      ORDER BY first_name
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching employees:', error);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
});

app.get('/api/employees/:id/dashboard', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const isAdmin = req.user.role === 'admin';
    const isOwnDashboard = req.user.uuid === id;

    if (!isAdmin && !isOwnDashboard) {
      return res.status(403).json({ error: 'Cannot view other employee dashboards' });
    }

    const employeeData = await pool.query('SELECT * FROM users WHERE uuid = $1', [id]);
    
    if (employeeData.rows.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    const employee = employeeData.rows[0];
    const emails = await pool.query('SELECT COUNT(*) FROM emails WHERE user_id = $1', [employee.id]);
    const invoices = await pool.query('SELECT SUM(amount) FROM invoices WHERE user_id = $1', [employee.id]);
    const performance = await pool.query('SELECT metric_name, value FROM performance_metrics WHERE user_id = $1', [employee.id]);

    res.json({
      employee,
      stats: {
        emailCount: parseInt(emails.rows[0].count),
        totalInvoices: parseFloat(invoices.rows[0].sum) || 0
      },
      performance: performance.rows
    });
  } catch (error) {
    console.error('Error fetching employee dashboard:', error);
    res.status(500).json({ error: 'Failed to fetch employee dashboard' });
  }
});

// Build credentials map from environment variables for email sync
const credentialsMap = {
  'info@namtech.com.na': process.env.EMAIL_PASSWORD_INFO_NAMTECH,
  'fanuel@namtech.com.na': process.env.EMAIL_PASSWORD_FANUEL_NAMTECH,
  'gisbert@namtech.com.na': process.env.EMAIL_PASSWORD_GISBERT_NAMTECH,
  'erica@namtech.com.na': process.env.EMAIL_PASSWORD_ERICA_NAMTECH,
  'support@namtech.com.na': process.env.EMAIL_PASSWORD_SUPPORT_NAMTECH,
  'sales@namtech.com.na': process.env.EMAIL_PASSWORD_SALES_NAMTECH,
  'jeremy@namtech.com.na': process.env.EMAIL_PASSWORD_JEREMY_NAMTECH,
  'julius@namtech.com.na': process.env.EMAIL_PASSWORD_JULIUS_NAMTECH,
  'info@effectivemedia.com.na': process.env.EMAIL_PASSWORD_INFO_EFFECTIVEMEDIA,
  'david@effectivemedia.com.na': process.env.EMAIL_PASSWORD_DAVID_EFFECTIVEMEDIA,
  'erica@effectivemedia.com.na': process.env.EMAIL_PASSWORD_ERICA_EFFECTIVEMEDIA,
  'shimwe@effectivemedia.com.na': process.env.EMAIL_PASSWORD_SHIMWE_EFFECTIVEMEDIA,
  'info@efficientegroup.com': process.env.EMAIL_PASSWORD_INFO_EFFICIENTEGROUP,
  'david@efficientegroup.com': process.env.EMAIL_PASSWORD_DAVID_EFFICIENTEGROUP,
  'erica@efficientegroup.com': process.env.EMAIL_PASSWORD_ERICA_EFFICIENTEGROUP,
  'absai@efficientegroup.com': process.env.EMAIL_PASSWORD_ABSAI_EFFICIENTEGROUP,
  'shimwe@efficientegroup.com': process.env.EMAIL_PASSWORD_SHIMWE_EFFICIENTEGROUP,
  'info@agilitylogistics.com.na': process.env.EMAIL_PASSWORD_INFO_AGILITYLOGISTICS,
  'fanuel@agilitylogistics.com.na': process.env.EMAIL_PASSWORD_FANUEL_AGILITYLOGISTICS,
  'info@rubberstamps.com.na': process.env.EMAIL_PASSWORD_INFO_RUBBERSTAMPS,
  'fanuel@rubberstamps.com.na': process.env.EMAIL_PASSWORD_FANUEL_RUBBERSTAMPS,
  'erica@rubberstamps.com.na': process.env.EMAIL_PASSWORD_ERICA_RUBBERSTAMPS,
  'gisbert@rubberstamps.com.na': process.env.EMAIL_PASSWORD_GISBERT_RUBBERSTAMPS
};

// Start email sync scheduler if credentials are available
if (Object.values(credentialsMap).some(pwd => pwd)) {
  try {
    syncScheduler.start(credentialsMap, process.env.EMAIL_SYNC_SCHEDULE || '*/15 * * * *');
  } catch (error) {
    console.error('⚠️  Failed to start email sync scheduler:', error.message);
  }
}

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`✓ Server running on http://localhost:${PORT}`);
  console.log(`✓ API Documentation: http://localhost:${PORT}/api/health`);
});

module.exports = app;
