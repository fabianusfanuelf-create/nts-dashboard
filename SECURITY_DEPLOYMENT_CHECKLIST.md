# ✅ Security Deployment Checklist

## 🎯 Goal: Deploy NTS Dashboard Securely
**Key Principle**: NO automatic email sending - only drafts that users manually send

---

## 📋 Phase 1: Implement Email Drafts (TODAY)

### Setup Email Draft Routes
- [ ] Copy `backend/routes/email-drafts.js` to backend
- [ ] Update `backend/server.js`:
  ```javascript
  const emailDraftRoutes = require('./routes/email-drafts');
  app.use('/api/email-drafts', emailDraftRoutes);
  ```

### Create Database Table
- [ ] Run migration:
  ```bash
  cd backend
  node scripts/add-email-drafts-table.js
  ```

### Test Email Drafts
- [ ] Start backend: `npm start`
- [ ] Test POST /api/email-drafts (should create draft, not send)
- [ ] Test GET /api/email-drafts (should list drafts)
- [ ] Verify database has records in `email_drafts` table

---

## 🔐 Phase 2: Security Hardening (WITHIN 1 WEEK)

### Install Security Packages
```bash
npm install helmet express-rate-limit joi dotenv
```
- [ ] Helmet (security headers)
- [ ] express-rate-limit (brute force protection)
- [ ] joi (input validation)
- [ ] dotenv (environment variables)

### Update backend/server.js

#### Add Helmet Headers
```javascript
const helmet = require('helmet');
app.use(helmet());
```
- [ ] Security headers installed
- [ ] CSP (Content Security Policy) enabled
- [ ] HSTS (HTTP Strict Transport Security) enabled

#### Add Rate Limiting
```javascript
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({ windowMs: 15*60*1000, max: 100 });
app.use(limiter);
```
- [ ] Global rate limit: 100 req per 15 min
- [ ] Auth endpoint limit: 5 attempts per 15 min
- [ ] Email draft limit: 10 drafts per hour

### Create .env File
```env
DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=secure_password
NODE_ENV=production
JWT_SECRET=very_long_random_secret_min_32_chars
CORS_ORIGIN=https://app.namtech.com.na
```
- [ ] .env created with all variables
- [ ] .env added to .gitignore
- [ ] No credentials in code

### Enable HTTPS
- [ ] SSL certificate obtained (Let's Encrypt)
- [ ] server.js configured for HTTPS
- [ ] All HTTP redirects to HTTPS
- [ ] HSTS headers enabled

### Update Frontend JWT Storage
- [ ] Remove localStorage token storage
- [ ] Switch to httpOnly cookies
- [ ] Update axios/fetch to use cookies automatically

### Update CORS Configuration
```javascript
const corsOptions = {
  origin: 'https://app.namtech.com.na',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE']
};
app.use(cors(corsOptions));
```
- [ ] CORS origin set to production domain
- [ ] Only necessary methods allowed
- [ ] Credentials enabled for cookies

---

## 🛡️ Phase 3: Pre-Production Verification

### Code Review
- [ ] No hardcoded credentials
- [ ] All inputs validated
- [ ] All queries parameterized
- [ ] No email sending endpoints exist
- [ ] Rate limiting on all auth routes
- [ ] Security headers present

### Security Audit
```bash
npm audit
npm audit fix  # Only if safe
```
- [ ] npm audit run successfully
- [ ] No critical vulnerabilities
- [ ] All dependencies up to date

### Environment Verification
- [ ] NODE_ENV=production in production
- [ ] JWT_SECRET is 32+ characters
- [ ] Database credentials correct
- [ ] CORS_ORIGIN set to production domain
- [ ] SSL certificate valid and installed

### Database Security
- [ ] All queries use parameterized statements
- [ ] user_locations table has proper indexes
- [ ] email_drafts table created successfully
- [ ] Foreign key constraints in place
- [ ] ON DELETE CASCADE configured

### Authentication Security
- [ ] bcrypt hashing working
- [ ] JWT expiration set (24h default)
- [ ] Token refresh working (if implemented)
- [ ] httpOnly cookies enabled
- [ ] Secure flag set for HTTPS

### Email Draft Security
- [ ] Email drafts cannot be sent by API
- [ ] No SMTP credentials in backend
- [ ] Draft creation audit logged
- [ ] User can only see own drafts
- [ ] Draft updates properly authenticated

---

## 🚀 Phase 4: Production Deployment

### Pre-Flight Checks
- [ ] All tests passing
- [ ] No console.errors in logs
- [ ] Security checklist 100% complete
- [ ] Backup database before deployment
- [ ] Team aware of deployment window

### Deployment Steps
```bash
# 1. Backup current state
git stash
git branch backup-$(date +%Y%m%d)

# 2. Pull security updates
git pull origin main

# 3. Install dependencies
npm install

# 4. Run migrations
node scripts/add-locations-table.js
node scripts/add-email-drafts-table.js

# 5. Run security audit
npm audit

# 6. Start application
NODE_ENV=production npm start
```
- [ ] All migrations successful
- [ ] No errors on startup
- [ ] All routes responding

### Post-Deployment Verification
- [ ] API health check: GET /api/health → 200
- [ ] Authentication working: POST /api/auth/login
- [ ] Location tracking working: POST /api/locations/record-login
- [ ] Email drafts working: POST /api/email-drafts
- [ ] Logs monitoring active
- [ ] Database backup verified

### Monitoring Setup
- [ ] Error logging enabled
- [ ] Request logging enabled
- [ ] Performance monitoring active
- [ ] Alert system configured
- [ ] On-call support assigned

---

## 🔍 Security Verification Tests

### Test Draft Creation (No Send)
```bash
curl -X POST https://app.namtech.com.na/api/email-drafts \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"to":"user@company.com","subject":"Test","body":"Hello"}'
```
✅ Expected: 201 Created (draft stored, not sent)

### Test Send Endpoint (Should Fail)
```bash
curl -X POST https://app.namtech.com.na/api/emails/send \
  -H "Authorization: Bearer TOKEN"
```
✅ Expected: 404 Not Found (endpoint doesn't exist)

### Test Rate Limiting
```bash
# Try 10 rapid requests
for i in {1..10}; do
  curl https://app.namtech.com.na/api/health
done
```
✅ Expected: 7th request should get rate limit error

### Test HTTPS Enforcement
```bash
curl http://app.namtech.com.na
```
✅ Expected: Redirect to https:// or connection refused

### Test Security Headers
```bash
curl -I https://app.namtech.com.na/api/health
```
✅ Expected: See security headers:
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- Strict-Transport-Security: max-age=31536000

---

## 📊 Deployment Status

### ✅ COMPLETE
- [x] Email drafts system designed
- [x] Security architecture documented
- [x] Email draft routes implemented
- [x] Database migration created
- [x] Security guides written
- [x] Testing protocols defined

### ⏳ IN PROGRESS
- [ ] Security package installation
- [ ] Helmet middleware configuration
- [ ] Rate limiting setup
- [ ] HTTPS certificate installation
- [ ] Environment variables configuration

### ⏭️ NOT STARTED
- [ ] Frontend JWT update (use cookies)
- [ ] Production CORS configuration
- [ ] Database performance tuning
- [ ] Monitoring and alerts setup
- [ ] Logging infrastructure

---

## 🎓 Key Security Decisions

### ✅ IMPLEMENTED
- **NO Email Sending**: Drafts only - users send manually
- **NO Email Credentials**: Not stored in application
- **Parameterized Queries**: SQL injection prevention
- **Password Hashing**: bcrypt with salt
- **JWT Authentication**: Secure token-based auth
- **Role-Based Access**: Admin vs Employee permissions

### ⏳ TO IMPLEMENT
- **Helmet Security Headers**: CSP, HSTS, etc.
- **Rate Limiting**: Prevent brute force
- **Input Validation**: Joi schema validation
- **HTTPS Enforcement**: SSL certificate + redirects
- **httpOnly Cookies**: JWT storage security
- **Request Logging**: Audit trail

### ❌ INTENTIONALLY EXCLUDED
- **Email Sending API**: Security by design
- **SMTP Credentials**: Never stored in app
- **Automatic Notifications**: Only drafts supported
- **API-Triggered Emails**: No background jobs

---

## 📞 Quick Reference

### Common Commands
```bash
# Start development
npm start

# Run database migrations
node scripts/add-locations-table.js
node scripts/add-email-drafts-table.js

# Check security
npm audit

# Test API
curl http://localhost:5001/api/health

# View logs
tail -f logs/app.log
```

### Environment Setup
```bash
# Create .env
cp .env.example .env

# Edit with your values
nano .env

# Never commit this file
echo ".env" >> .gitignore
```

### Database Access
```bash
# Connect to PostgreSQL
psql -U postgres -d nts_dashboard

# Check email_drafts table
\d email_drafts

# View recent drafts
SELECT * FROM email_drafts ORDER BY created_at DESC LIMIT 10;
```

---

## ✨ Success Criteria

✅ **Deployment is successful when:**
- [ ] All migrations run without errors
- [ ] No email sending endpoints exist
- [ ] Rate limiting blocks excessive requests
- [ ] HTTPS is enforced (HTTP → HTTPS redirect)
- [ ] Security headers present in responses
- [ ] Email drafts can be created and read
- [ ] Email drafts cannot be sent by API
- [ ] All tests passing
- [ ] No critical vulnerabilities in npm audit
- [ ] Team trained on new draft workflow
- [ ] Monitoring and alerts active

---

**Version**: 1.0
**Last Updated**: December 2026
**Responsibility**: DevOps/Security Team
**Timeline**: Phase 1 today, Phase 2 within 1 week, Phase 3 before production
