const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { verifyToken, requireRole } = require('../middleware/auth');

// Create a new client/supplier
router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { companyName, contactPerson, email, phone, address, city, country, industry, clientType } = req.body;

  if (!companyName) {
    return res.status(400).json({ error: 'Company name is required' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO clients
       (company_name, contact_person, email, phone, address, city, country, industry, client_type, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       RETURNING id, uuid, company_name, client_type, status, email, phone`,
      [companyName, contactPerson, email, phone, address, city, country, industry, clientType || 'client', 'active']
    );

    const client = result.rows[0];
    res.json({ success: true, client });
  } catch (error) {
    console.error('Error creating client:', error);
    res.status(500).json({ error: 'Failed to create client' });
  }
});

// Get all clients with filters
router.get('/', verifyToken, async (req, res) => {
  try {
    const clientType = req.query.type;
    const status = req.query.status;

    let query = `
      SELECT id, uuid, company_name, contact_person, email, phone,
             city, country, industry, client_type, status, annual_spend, created_at
      FROM clients
      WHERE 1=1
    `;
    const params = [];

    if (clientType) {
      query += ` AND client_type = $${params.length + 1}`;
      params.push(clientType);
    }

    if (status) {
      query += ` AND status = $${params.length + 1}`;
      params.push(status);
    }

    query += ` ORDER BY company_name ASC LIMIT 100`;

    const result = await pool.query(query, params);
    res.json({ count: result.rows.length, clients: result.rows });
  } catch (error) {
    console.error('Error fetching clients:', error);
    res.status(500).json({ error: 'Failed to fetch clients' });
  }
});

// Get client by ID with contacts and projects
router.get('/:clientId', verifyToken, async (req, res) => {
  try {
    const client = await pool.query(
      `SELECT * FROM clients WHERE id = $1`,
      [req.params.clientId]
    );

    if (client.rows.length === 0) {
      return res.status(404).json({ error: 'Client not found' });
    }

    // Get contacts
    const contacts = await pool.query(
      `SELECT * FROM client_contacts WHERE client_id = $1`,
      [req.params.clientId]
    );

    // Get projects
    const projects = await pool.query(
      `SELECT id, uuid, name, status, start_date, end_date, budget FROM projects WHERE client_id = $1`,
      [req.params.clientId]
    );

    res.json({
      client: client.rows[0],
      contacts: contacts.rows,
      projects: projects.rows
    });
  } catch (error) {
    console.error('Error fetching client:', error);
    res.status(500).json({ error: 'Failed to fetch client' });
  }
});

// Update client
router.patch('/:clientId', verifyToken, requireRole('admin'), async (req, res) => {
  const { companyName, contactPerson, email, phone, address, city, country, status } = req.body;

  try {
    const result = await pool.query(
      `UPDATE clients
       SET company_name = COALESCE($1, company_name),
           contact_person = COALESCE($2, contact_person),
           email = COALESCE($3, email),
           phone = COALESCE($4, phone),
           address = COALESCE($5, address),
           city = COALESCE($6, city),
           country = COALESCE($7, country),
           status = COALESCE($8, status),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $9
       RETURNING id, company_name, email, phone, status`,
      [companyName, contactPerson, email, phone, address, city, country, status, req.params.clientId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Client not found' });
    }

    res.json({ success: true, client: result.rows[0] });
  } catch (error) {
    console.error('Error updating client:', error);
    res.status(500).json({ error: 'Failed to update client' });
  }
});

// Add contact to client
router.post('/:clientId/contacts', verifyToken, async (req, res) => {
  const { contactName, contactTitle, email, phone, isPrimary } = req.body;

  if (!contactName) {
    return res.status(400).json({ error: 'Contact name is required' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO client_contacts (client_id, contact_name, contact_title, email, phone, is_primary, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
       RETURNING id, contact_name, email, phone, is_primary`,
      [req.params.clientId, contactName, contactTitle, email, phone, isPrimary || false]
    );

    res.json({ success: true, contact: result.rows[0] });
  } catch (error) {
    console.error('Error adding contact:', error);
    res.status(500).json({ error: 'Failed to add contact' });
  }
});

module.exports = router;
