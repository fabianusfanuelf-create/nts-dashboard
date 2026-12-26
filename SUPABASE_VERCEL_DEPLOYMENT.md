# 🚀 Complete Deployment Guide: Supabase + Vercel

## Phase 1: Supabase Setup (5 minutes)

### Step 1: Create Supabase Project
1. Go to https://supabase.com
2. Sign in with GitHub (use your account)
3. Click "New Project"
4. Project details:
   - **Name**: `nts-dashboard`
   - **Database Password**: Create a strong password (save it!)
   - **Region**: Choose closest to your users (or default)
5. Click "Create new project" (waits 2-3 minutes)

### Step 2: Create Tables
Once Supabase is ready:

1. Go to **SQL Editor** in the sidebar
2. Run this SQL to create tables:

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  full_name VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Attendance/Check-in table
CREATE TABLE attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  location VARCHAR(50),
  reason TEXT,
  selfie_data TEXT,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tenders table
CREATE TABLE tenders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  budget VARCHAR(100),
  status VARCHAR(50) DEFAULT 'Active',
  requirements JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenders ENABLE ROW LEVEL SECURITY;
```

### Step 3: Get Connection String
1. Go to **Settings → Database** (left sidebar)
2. Find "Connection String"
3. Select "Nodejs" mode
4. Copy the connection string
5. Replace `[YOUR-PASSWORD]` with your database password

**Save this!** You'll need it for environment variables.

Format: `postgresql://postgres:[password]@[host]:[port]/postgres`

---

## Phase 2: Vercel Deployment (10 minutes)

### Step 4: Deploy to Vercel
1. Go to https://vercel.com
2. Sign in with GitHub
3. Click "New Project"
4. Select: `fabianusfanuelf-create/nts-dashboard`
5. Click "Import"

### Step 5: Configure Environment Variables
In Vercel Project Settings → Environment Variables, add:

```
DATABASE_URL = postgresql://postgres:[password]@[host]:[port]/postgres
JWT_SECRET = your-secure-random-string-here
REACT_APP_API_URL = https://app.namtech.com.na/api
NODE_ENV = production
```

**Generate JWT_SECRET:**
```bash
openssl rand -hex 32
```

### Step 6: Configure Domain
In Vercel:
1. Go to **Settings → Domains**
2. Click "Add Domain"
3. Enter: `app.namtech.com.na`
4. Follow instructions to add DNS records to your domain registrar

**You'll need to add these DNS records:**
- **Type**: CNAME
- **Name**: app
- **Value**: cname.vercel-dns.com

(Vercel will show exact instructions)

### Step 7: Deploy
1. Back in Vercel project
2. Click "Deploy"
3. Wait for build to complete (2-3 minutes)
4. Check "Deployments" tab for status

---

## Phase 3: Testing

### Test API Endpoint
```bash
curl https://app.namtech.com.na/api/health
```

Should return:
```json
{
  "status": "API is running on Vercel",
  "timestamp": "2026-12-26T..."
}
```

### Test Frontend
Visit: https://app.namtech.com.na

Should load:
- NTS Dashboard homepage
- Navigation menu
- All pages accessible

---

## Checklist

- [ ] Supabase project created
- [ ] Tables created with SQL
- [ ] Connection string obtained
- [ ] Vercel project imported
- [ ] Environment variables added
- [ ] Domain configured in Vercel
- [ ] DNS records updated at domain registrar
- [ ] Deployment completed
- [ ] API health check passed
- [ ] Frontend loads successfully

---

## Troubleshooting

**If deployment fails:**
1. Check Vercel build logs (Deployments tab)
2. Verify environment variables are set
3. Ensure DATABASE_URL is correct (with password)

**If domain not working:**
1. Check DNS propagation (up to 48 hours)
2. Verify CNAME record is correct
3. Wait and retry (usually 5-10 minutes)

**If database connection fails:**
1. Verify password is correct
2. Check IP whitelist in Supabase (allow all for now)
3. Test connection string format

---

## Support
- Vercel Docs: https://vercel.com/docs
- Supabase Docs: https://supabase.com/docs
- NTS Dashboard GitHub: https://github.com/fabianusfanuelf-create/nts-dashboard

