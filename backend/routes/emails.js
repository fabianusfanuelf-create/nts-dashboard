// Email API Routes
// Routes for accessing synced emails with role-based access control

const express = require('express');
const router = express.Router();
const emailController = require('../services/email/emailController');
const { verifyToken } = require('../middleware/auth');

// All email routes require authentication
router.use(verifyToken);

/**
 * GET /api/emails
 * Get paginated list of emails for authenticated user
 * Query params: limit, offset, search, company, status
 */
router.get('/', emailController.getEmails);

/**
 * GET /api/emails/stats
 * Get email statistics (total, unread, flagged, by company)
 */
router.get('/stats', emailController.getEmailStats);

/**
 * GET /api/emails/companies
 * Get list of companies user has access to
 */
router.get('/companies', emailController.getUserCompanies);

/**
 * GET /api/emails/:id
 * Get full details for a specific email including attachments
 */
router.get('/:id', emailController.getEmailDetail);

module.exports = router;
