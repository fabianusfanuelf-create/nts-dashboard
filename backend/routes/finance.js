const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { verifyToken, requireRole } = require('../middleware/auth');

// Create invoice
router.post('/invoices', verifyToken, async (req, res) => {
  const { invoiceNumber, clientId, projectId, amount, issuedDate, dueDate, description } = req.body;

  if (!invoiceNumber || !clientId || !amount) {
    return res.status(400).json({ error: 'Invoice number, client, and amount are required' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO invoices
       (invoice_number, client_id, project_id, amount, currency, status, issued_date, due_date, description, created_by_id, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       RETURNING id, uuid, invoice_number, amount, status, issued_date, due_date`,
      [invoiceNumber, clientId, projectId, amount, 'NAD', 'draft', issuedDate, dueDate, description, req.user.id]
    );

    const invoice = result.rows[0];
    res.json({ success: true, invoice });
  } catch (error) {
    console.error('Error creating invoice:', error);
    res.status(500).json({ error: 'Failed to create invoice' });
  }
});

// Get invoices with filters
router.get('/invoices', verifyToken, async (req, res) => {
  try {
    const status = req.query.status;
    const clientId = req.query.clientId;
    const isAdmin = req.user.role === 'admin';

    let query = `
      SELECT i.id, i.uuid, i.invoice_number, i.amount, i.status, i.issued_date, i.due_date,
             c.company_name, p.name as project_name
      FROM invoices i
      LEFT JOIN clients c ON i.client_id = c.id
      LEFT JOIN projects p ON i.project_id = p.id
      WHERE 1=1
    `;
    const params = [];

    if (!isAdmin) {
      query += ` AND i.created_by_id = $${params.length + 1}`;
      params.push(req.user.id);
    }

    if (status) {
      query += ` AND i.status = $${params.length + 1}`;
      params.push(status);
    }

    if (clientId) {
      query += ` AND i.client_id = $${params.length + 1}`;
      params.push(clientId);
    }

    query += ` ORDER BY i.due_date DESC LIMIT 50`;

    const result = await pool.query(query, params);
    res.json({ count: result.rows.length, invoices: result.rows });
  } catch (error) {
    console.error('Error fetching invoices:', error);
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

// Get invoice by ID
router.get('/invoices/:invoiceId', verifyToken, async (req, res) => {
  try {
    const invoice = await pool.query(
      `SELECT i.*, c.company_name, p.name as project_name
       FROM invoices i
       LEFT JOIN clients c ON i.client_id = c.id
       LEFT JOIN projects p ON i.project_id = p.id
       WHERE i.id = $1`,
      [req.params.invoiceId]
    );

    if (invoice.rows.length === 0) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    // Get transactions
    const transactions = await pool.query(
      `SELECT id, uuid, transaction_type, amount, transaction_date, description
       FROM financial_transactions WHERE invoice_id = $1
       ORDER BY transaction_date DESC`,
      [req.params.invoiceId]
    );

    res.json({
      invoice: invoice.rows[0],
      transactions: transactions.rows
    });
  } catch (error) {
    console.error('Error fetching invoice:', error);
    res.status(500).json({ error: 'Failed to fetch invoice' });
  }
});

// Update invoice status
router.patch('/invoices/:invoiceId/status', verifyToken, async (req, res) => {
  const { status } = req.body;

  if (!['draft', 'sent', 'paid', 'overdue', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  try {
    const paidDate = status === 'paid' ? new Date() : null;

    const result = await pool.query(
      `UPDATE invoices
       SET status = $1, paid_date = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING id, invoice_number, status, paid_date`,
      [status, paidDate, req.params.invoiceId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    res.json({ success: true, invoice: result.rows[0] });
  } catch (error) {
    console.error('Error updating invoice:', error);
    res.status(500).json({ error: 'Failed to update invoice' });
  }
});

// Record payment/transaction
router.post('/invoices/:invoiceId/payments', verifyToken, async (req, res) => {
  const { amount, transactionType, description } = req.body;

  if (!amount || !transactionType) {
    return res.status(400).json({ error: 'Amount and transaction type are required' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO financial_transactions
       (invoice_id, transaction_type, amount, currency, transaction_date, description, recorded_by_id, created_at)
       VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP, $5, $6, CURRENT_TIMESTAMP)
       RETURNING id, uuid, transaction_type, amount, transaction_date`,
      [req.params.invoiceId, transactionType, amount, 'NAD', description, req.user.id]
    );

    // Update invoice status to paid if payment equals invoice amount
    const invoice = await pool.query(`SELECT amount FROM invoices WHERE id = $1`, [req.params.invoiceId]);
    const totalPaid = await pool.query(
      `SELECT COALESCE(SUM(amount), 0) as total FROM financial_transactions WHERE invoice_id = $1 AND transaction_type = 'payment'`,
      [req.params.invoiceId]
    );

    if (totalPaid.rows[0].total >= invoice.rows[0].amount) {
      await pool.query(
        `UPDATE invoices SET status = 'paid', paid_date = CURRENT_TIMESTAMP WHERE id = $1`,
        [req.params.invoiceId]
      );
    }

    res.json({ success: true, transaction: result.rows[0] });
  } catch (error) {
    console.error('Error recording payment:', error);
    res.status(500).json({ error: 'Failed to record payment' });
  }
});

// Get financial summary
router.get('/summary', verifyToken, async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';

    // Total revenue
    const revenue = await pool.query(`
      SELECT COUNT(*) as count, COALESCE(SUM(amount), 0) as total
      FROM invoices
      WHERE status = 'paid'
      ${!isAdmin ? `AND created_by_id = $1` : ''}
    `, isAdmin ? [] : [req.user.id]);

    // Outstanding
    const outstanding = await pool.query(`
      SELECT COUNT(*) as count, COALESCE(SUM(amount), 0) as total
      FROM invoices
      WHERE status IN ('sent', 'overdue')
      ${!isAdmin ? `AND created_by_id = $1` : ''}
    `, isAdmin ? [] : [req.user.id]);

    // Overdue
    const overdue = await pool.query(`
      SELECT COUNT(*) as count, COALESCE(SUM(amount), 0) as total
      FROM invoices
      WHERE status = 'overdue' OR (status != 'paid' AND due_date < CURRENT_DATE)
      ${!isAdmin ? `AND created_by_id = $1` : ''}
    `, isAdmin ? [] : [req.user.id]);

    res.json({
      revenue: revenue.rows[0],
      outstanding: outstanding.rows[0],
      overdue: overdue.rows[0]
    });
  } catch (error) {
    console.error('Error fetching financial summary:', error);
    res.status(500).json({ error: 'Failed to fetch financial summary' });
  }
});

module.exports = router;
