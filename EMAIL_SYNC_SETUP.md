# 📧 Email Sync System - Setup & Configuration Guide

## Overview

The NTS Dashboard now includes a **production-ready email sync system** that:
- ✅ Connects to all 5 company domains via IMAP
- ✅ Syncs real emails into a PostgreSQL database
- ✅ Enforces role-based access control (who sees which emails)
- ✅ Runs automated sync every 15 minutes
- ✅ Integrates with the existing NTS Dashboard

---

## System Architecture

```
┌─────────────────────┐
│   Email Accounts    │
│  (5 companies,      │
│   24 accounts)      │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   IMAP Service      │
│  (Connects & pulls) │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   PostgreSQL DB     │
│  (Stores emails)    │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Email API         │
│  (Access control)   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  NTS Dashboard      │
│  (User view)        │
└─────────────────────┘
```

---

## 🔧 Installation & Setup

### Step 1: Install Required Dependencies

```bash
cd backend
npm install imap mailparser node-cron
```

### Step 2: Create Email Schema in Database

```bash
node scripts/createEmailSchema.js
```

This creates tables:
- `email_accounts` - Email account configuration
- `emails` - Synced email messages
- `email_attachments` - Attachment metadata
- `email_sync_logs` - Sync history & logs
- `email_access_control` - User permissions

### Step 3: Get Email Account Passwords from cPanel

You already have WHM access. Now extract email passwords for each account:

**Option A: Via cPanel UI (Recommended)**
```
cPanel > Email Accounts > Set Password for each account
```

**Option B: Via WHM API**
```bash
curl -k -u root:PASSWORD https://host.namtech.com.na:2087/json-api/cpanel \
  ?cpanel_jsonapi_version=2 \
  &cpanel_jsonapi_module=Email \
  &cpanel_jsonapi_func=listpops
```

### Step 4: Configure Email Sync

Create a `.env` file in backend directory:

```env
# Email Sync Configuration
EMAIL_IMAP_SERVER=mail.namtech.com.na
EMAIL_IMAP_PORT=993
EMAIL_SYNC_SCHEDULE="*/15 * * * *"  # Run every 15 minutes

# Email Account Passwords (from Step 3)
EMAIL_PASSWORD_INFO_NAMTECH=password_here
EMAIL_PASSWORD_FANUEL_NAMTECH=password_here
EMAIL_PASSWORD_GISBERT_NAMTECH=password_here
EMAIL_PASSWORD_ERICA_NAMTECH=password_here
EMAIL_PASSWORD_SUPPORT_NAMTECH=password_here
EMAIL_PASSWORD_SALES_NAMTECH=password_here
EMAIL_PASSWORD_JEREMY_NAMTECH=password_here
EMAIL_PASSWORD_JULIUS_NAMTECH=password_here

# ... (repeat for other domains: effectivemedia, efficientegroup, agilitylogistics, rubberstamps)
```

### Step 5: Update Backend Server (server.js)

Add email routes to your Express server:

```javascript
// In server.js, after existing routes:

const emailRoutes = require('./routes/emails');
const syncScheduler = require('./services/email/syncScheduler');

// Mount email routes
app.use('/api/emails', emailRoutes);

// Start email sync scheduler on server start
const credentialsMap = {
  'info@namtech.com.na': process.env.EMAIL_PASSWORD_INFO_NAMTECH,
  'fanuel@namtech.com.na': process.env.EMAIL_PASSWORD_FANUEL_NAMTECH,
  // ... (add all email passwords)
};

syncScheduler.start(credentialsMap, process.env.EMAIL_SYNC_SCHEDULE || '*/15 * * * *');
```

---

## 🔐 Access Control Configuration

The system enforces email access based on the configuration in `config/emailAccounts.js`:

### Example: Fabianus Fanuel's Access

```javascript
{
  email: 'fanuel@namtech.com.na',
  allowedUsers: ['fabianus']  // Only Fabianus can see this
}

{
  email: 'info@namtech.com.na',
  allowedUsers: ['fabianus', 'gisbert', 'erica', 'jeremy', 'david']  // Multiple users
}
```

### Current Access Matrix

| User | Companies | Email Accounts |
|------|-----------|----------------|
| **Fabianus Fanuel** | Namibia Tech, Agility Logistics, Windhoek Stationery | 6 accounts |
| **Gisbert Itenge** | Namibia Tech, Windhoek Stationery | 3 accounts |
| **Erica Nghaalukako** | All 5 companies | 8 accounts |
| **Jeremy Akwenye** | Namibia Tech | 2 accounts |
| **David Julius** | Namibia Tech, Effective Media, Efficiente Group | 8 accounts |
| **Absai Shimali** | Efficiente Group | 2 accounts |

---

## 📊 API Endpoints

### Get Emails (with pagination & filters)
```
GET /api/emails?limit=50&offset=0&search=invoice&company=Namibia Technology Solutions&status=unread
```

**Response:**
```json
{
  "emails": [
    {
      "id": 1,
      "from_address": "client@example.com",
      "subject": "Invoice #12345",
      "received_at": "2026-10-29T10:30:00Z",
      "priority": "high",
      "is_read": false,
      "is_flagged": false,
      "email_company": "Namibia Technology Solutions",
      "attachment_count": 2
    }
  ],
  "total": 245,
  "limit": 50,
  "offset": 0,
  "allowed_accounts": 6
}
```

### Get Email Statistics
```
GET /api/emails/stats
```

**Response:**
```json
{
  "total": 245,
  "unread": 12,
  "flagged": 3,
  "high_priority": 8,
  "by_company": {
    "Namibia Technology Solutions": {"total": 120, "unread": 8},
    "Effective Media Group": {"total": 65, "unread": 3},
    "Efficiente Investment Group": {"total": 45, "unread": 1},
    "Agility Logistics Group": {"total": 10, "unread": 0},
    "Windhoek Stationery & Stamps": {"total": 5, "unread": 0}
  }
}
```

### Get User's Companies
```
GET /api/emails/companies
```

**Response:**
```json
{
  "companies": [
    {
      "name": "Namibia Technology Solutions",
      "email_count": 6,
      "emails": ["info@namtech.com.na", "fanuel@namtech.com.na", ...]
    }
  ],
  "total": 5
}
```

### Get Email Details
```
GET /api/emails/123
```

**Response:**
```json
{
  "email": {
    "id": 123,
    "from_address": "client@example.com",
    "subject": "Invoice #12345",
    "body": "...",
    "html_body": "...",
    "received_at": "2026-10-29T10:30:00Z",
    "priority": "high",
    "is_read": true,
    "attachments": [...]
  },
  "attachments": [
    {
      "id": 1,
      "filename": "invoice.pdf",
      "mime_type": "application/pdf",
      "size": 245632
    }
  ]
}
```

---

## 🔄 Email Sync Process

### Automatic Sync (Every 15 minutes)
1. Scheduler triggers sync
2. For each email account:
   - Connects via IMAP
   - Fetches new emails since last sync
   - Parses email (headers, body, attachments)
   - Stores in database
   - Logs sync status
3. Updates `last_sync_time` for each account

### Manual Sync (On-demand)
```javascript
const imapService = require('./services/email/imapService');

await imapService.syncAccount('fanuel-namtech', 'password123');
```

### Sync Logs
All sync activity is logged in `email_sync_logs` table:
- Account synced
- Number of emails processed
- Errors encountered
- Sync duration

---

## 🚀 Deployment

### Development
```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd frontend
npm start
```

### Production
```bash
# Deploy backend to production server
# Start with email sync enabled
NODE_ENV=production npm start
```

---

## 🐛 Troubleshooting

### "Can't connect to IMAP server"
- Check email password is correct
- Verify IMAP is enabled for the email account in cPanel
- Confirm firewall allows port 993

### "Sync taking too long"
- Check database performance
- Verify email account has reasonable number of emails
- Check server CPU/memory usage

### "Emails not showing up"
- Wait for next scheduled sync (max 15 minutes)
- Force manual sync: `await imapService.syncAccount(...)`
- Check `email_sync_logs` for errors
- Verify user has access to that email account

### "Access denied to this email"
- Check `emailAccounts.js` - user may not be in `allowedUsers` list
- Verify user role has permission to that email account company

---

## 📝 Maintenance

### Weekly
- Monitor `email_sync_logs` for errors
- Check database disk usage
- Verify sync duration < 5 minutes per account

### Monthly
- Archive old emails (older than 90 days) to save space
- Review and update email access permissions
- Check for failed sync accounts

### Yearly
- Review email account credentials
- Update email server configuration if ISP changes
- Audit access control matrix

---

## 🔒 Security Best Practices

1. **Never commit passwords** - Use .env file (in .gitignore)
2. **Rotate credentials** - Change email passwords periodically
3. **IMAP over TLS** - Always use port 993 (secure)
4. **Database encryption** - Consider encrypting email bodies at rest
5. **Access logs** - Monitor `email_access_control` table
6. **IP whitelisting** - Restrict IMAP access to known IPs if possible

---

## 📞 Support

For issues or questions about the email sync system, refer to:
- System logs: `backend/logs/email-sync.log`
- Database logs: PostgreSQL error logs
- Sync status: `email_sync_logs` table

---

**System Status:** ✅ Ready to deploy
**Last Updated:** 2026-10-29
**Configured Accounts:** 24 email accounts across 5 companies
