# 🔒 NTS Dashboard - Security Hardening Guide

## Executive Summary

**CRITICAL SECURITY DECISION**: This system does **NOT** send emails automatically. It only allows users to CREATE DRAFTS. All email sending must be done manually by authorized personnel from their email client.

**Why**: This prevents a compromised application from sending unauthorized emails on behalf of the company.

---

## 🚨 Security Architecture

### Email Sending Policy

```
❌ NO SEND CAPABILITY IN APPLICATION
✅ DRAFTS ONLY - Create and read email drafts
✅ MANUAL SEND - User copies text to email client
✅ AUDIT TRAIL - All draft creation is logged
```

**Benefits:**
- If database is compromised → no emails sent
- If backend is compromised → no emails sent
- If frontend is compromised → no emails sent
- Only authentic, human-approved emails go out

---

## 🔧 Security Hardening Steps

### Step 1: Add Security Headers Middleware

Add to `backend/server.js`:

```javascript
const helmet = require('helmet');

// Add security headers
app.use(helmet());
app.use(helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'"],
    styleSrc: ["'self'", "'unsafe-inline'"],
    imgSrc: ["'self'", 'data:', 'https:'],
  },
}));

// Prevent clickjacking
app.use(helmet.frameguard({ action: 'deny' }));

// HSTS - enforce HTTPS
app.use(helmet.hsts({
  maxAge: 31536000, // 1 year
  includeSubDomains: true,
  preload: true,
}));
```

**Install dependency:**
```bash
npm install helmet
```

### Step 2: Add Rate Limiting

Add to `backend/server.js`:

```javascript
const rateLimit = require('express-rate-limit');

// Global rate limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

app.use(limiter);

// Stricter limiter for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // 5 login attempts per 15 minutes
  skipSuccessfulRequests: true,
});

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
```

**Install dependency:**
```bash
npm install express-rate-limit
```

### Step 3: Add Input Validation

Add to `backend/routes/email-drafts.js` (already included):

```javascript
const joi = require('joi');

const emailDraftSchema = joi.object({
  to: joi.string().email().required(),
  cc: joi.string().email().allow('', null),
  bcc: joi.string().email().allow('', null),
  subject: joi.string().max(500).required(),
  body: joi.string().max(10000).required(),
});

// Validate before processing
const { error, value } = emailDraftSchema.validate(req.body);
if (error) {
  return res.status(400).json({ error: error.details[0].message });
}
```

**Install dependency:**
```bash
npm install joi
```

### Step 4: Use Environment Variables

Create `.env` file (never commit this):

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_secure_password
DB_NAME=nts_dashboard

# API
PORT=5001
NODE_ENV=production
CORS_ORIGIN=https://app.namtech.com.na

# JWT
JWT_SECRET=your_very_long_random_secret_key_min_32_chars
JWT_EXPIRY=24h

# Email (for reference - NOT used by app)
SMTP_HOST=smtp.gmail.com
SMTP_USER=your_email@company.com
SMTP_PASSWORD=app_specific_password
```

**Add to `.gitignore`:**
```
.env
.env.local
.env.*.local
```

### Step 5: Enable HTTPS in Production

```javascript
const https = require('https');
const fs = require('fs');

if (process.env.NODE_ENV === 'production') {
  const options = {
    key: fs.readFileSync('/path/to/private-key.pem'),
    cert: fs.readFileSync('/path/to/certificate.pem')
  };
  https.createServer(options, app).listen(443);
} else {
  app.listen(process.env.PORT || 5001);
}
```

**Get free SSL certificate:**
```bash
# Using Let's Encrypt via Certbot
sudo certbot certonly --standalone -d app.namtech.com.na
```

### Step 6: Secure JWT Storage (Frontend)

**Current (VULNERABLE):**
```javascript
localStorage.setItem('token', jwtToken); // Vulnerable to XSS
```

**Secure:**
```javascript
// Backend sets httpOnly cookie
res.cookie('token', jwtToken, {
  httpOnly: true,  // Cannot be accessed by JavaScript
  secure: true,    // HTTPS only
  sameSite: 'strict', // CSRF protection
  maxAge: 24 * 60 * 60 * 1000 // 24 hours
});

// Frontend automatically includes cookie with requests
// No need to manually manage token
```

### Step 7: Add SQL Injection Prevention

Your code **already does this correctly** with parameterized queries:

```javascript
// ✅ SAFE - Parameterized query
await pool.query(
  'SELECT * FROM users WHERE email = $1',
  [userEmail]
);

// ❌ NEVER DO THIS - Vulnerable to SQL injection
await pool.query(
  `SELECT * FROM users WHERE email = '${userEmail}'`
);
```

### Step 8: Add CORS Configuration

Update `backend/server.js`:

```javascript
// Development
const corsOptions = {
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true, // Allow cookies
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
```

---

## 📋 Email Draft System Implementation

### Register Email Drafts Route

Add to `backend/server.js`:

```javascript
const emailDraftRoutes = require('./routes/email-drafts');

// Email drafts route (DRAFT ONLY - no sending)
app.use('/api/email-drafts', emailDraftRoutes);
```

### Create Database Table

```bash
cd backend
node scripts/add-email-drafts-table.js
```

### Frontend Usage

```javascript
// Create draft
const response = await fetch('/api/email-drafts', {
  method: 'POST',
  body: JSON.stringify({
    to: 'supplier@company.com',
    subject: 'Request for Quotation',
    body: 'Please provide pricing for...'
  })
});

// Draft is created but NOT sent
// User manually copies text to email client
```

---

## 🔐 Security Checklist

**BEFORE PRODUCTION DEPLOYMENT:**

- [ ] Install security packages: `npm install helmet express-rate-limit joi`
- [ ] Add Helmet middleware to server.js
- [ ] Add rate limiting to server.js
- [ ] Enable HTTPS with SSL certificate
- [ ] Verify `.env` is in `.gitignore`
- [ ] Set `NODE_ENV=production`
- [ ] Update CORS to production domain only
- [ ] Switch JWT storage to httpOnly cookies
- [ ] Create email_drafts table: `node scripts/add-email-drafts-table.js`
- [ ] Register email-drafts routes in server.js
- [ ] Remove any email sending endpoints
- [ ] Add security headers (CSP, HSTS, etc.)
- [ ] Test all authentication flows
- [ ] Run security audit: `npm audit`
- [ ] Review all environment variables
- [ ] Enable request logging
- [ ] Set up monitoring and alerts

---

## 🚀 Complete Security Setup Script

```bash
#!/bin/bash

echo "🔒 NTS Dashboard Security Setup"
echo "================================"

# Install security packages
echo "📦 Installing security packages..."
npm install helmet express-rate-limit joi dotenv

# Check Node environment
echo "✅ Verifying production settings..."
if [ "$NODE_ENV" != "production" ]; then
  echo "⚠️  WARNING: NODE_ENV not set to production"
fi

# Verify .env exists
if [ ! -f ".env" ]; then
  echo "⚠️  WARNING: .env file not found"
  echo "Create .env with database credentials"
fi

# Create email drafts table
echo "📊 Creating email_drafts table..."
node scripts/add-email-drafts-table.js

# Check for hardcoded credentials
echo "🔍 Checking for hardcoded credentials..."
if grep -r "password:" . --exclude-dir=node_modules --exclude-dir=.git; then
  echo "⚠️  WARNING: Found hardcoded credentials!"
fi

echo "✅ Security setup complete!"
echo ""
echo "NEXT STEPS:"
echo "1. Update backend/server.js with security middleware"
echo "2. Set environment variables in .env"
echo "3. Enable HTTPS with SSL certificate"
echo "4. Run npm audit to check for vulnerabilities"
echo "5. Test all authentication flows"
```

---

## 🔄 Architecture: Email Draft Flow

```
┌─────────────────────────────────────────────────────────┐
│  USER CREATES DRAFT IN APP                              │
├─────────────────────────────────────────────────────────┤
│  POST /api/email-drafts                                 │
│  { to, subject, body, tender_id, ... }                  │
└──────────────────┬──────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────┐
│  BACKEND VALIDATES & STORES IN DATABASE                 │
│  - Validates email format                               │
│  - Sanitizes input                                      │
│  - Checks user authorization                           │
│  - Logs draft creation for audit                        │
└──────────────────┬──────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────┐
│  DRAFT STORED IN email_drafts TABLE                      │
│  - Never sent automatically                             │
│  - User can read draft                                  │
│  - User can edit draft                                  │
│  - User can delete draft                                │
└──────────────────┬──────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────┐
│  USER MANUALLY SENDS EMAIL                              │
│  - Copy draft text from app                             │
│  - Paste into email client                              │
│  - User clicks SEND in email client                     │
│  - Only then does email leave company                   │
└─────────────────────────────────────────────────────────┘
```

---

## 🛡️ What's Protected

| Risk | Protection |
|------|-----------|
| Unauthorized email sending | ❌ No send endpoint |
| SQL injection | ✅ Parameterized queries |
| XSS attacks | ✅ CSP headers, input sanitization |
| Brute force login | ✅ Rate limiting |
| Token theft | ✅ httpOnly cookies |
| CSRF attacks | ✅ SameSite cookies |
| Insecure HTTPS | ✅ HSTS headers |
| Data disclosure | ✅ CORS restrictions |
| Clickjacking | ✅ X-Frame-Options header |
| Old dependencies | ✅ Regular npm audit |

---

## 📞 Security Incident Response

**If you suspect a breach:**

1. **Stop the application immediately**
   ```bash
   npm stop
   ```

2. **Review audit logs**
   - Check which drafts were created
   - Who created them and when
   - Database access logs

3. **Rotate credentials**
   ```bash
   # Change JWT_SECRET
   # Change database password
   # Update environment variables
   ```

4. **Audit database**
   ```sql
   -- Check for unauthorized records
   SELECT * FROM email_drafts ORDER BY created_at DESC;
   SELECT * FROM audit_log WHERE action = 'email_draft' ORDER BY created_at DESC;
   ```

5. **Restart with clean environment**
   ```bash
   npm start
   ```

---

## 📚 Security Resources

- [OWASP Top 10](https://owasp.org/Top10/)
- [Express.js Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [Helmet.js Documentation](https://helmetjs.github.io/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8949)
- [PostgreSQL Security](https://www.postgresql.org/docs/current/sql-syntax.html)

---

## 🎯 Key Principle

**"Security through Design"**

This system is designed so that even if an attacker compromises the application, they **CANNOT send emails** because that capability doesn't exist in the code.

The only way to send emails is through an authorized person's email client - no backdoor, no workaround, no exception.

---

**Version**: 1.0
**Last Updated**: December 2026
**Status**: Ready for Implementation ✅
**Email Sending**: DISABLED BY DESIGN 🔒
