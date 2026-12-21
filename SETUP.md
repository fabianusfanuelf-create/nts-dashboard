# NTS Dashboard - Setup Instructions

## Quick Start (5 minutes)

### Step 1: Install PostgreSQL
If you don't have PostgreSQL installed:
- **Mac**: `brew install postgresql`
- **Windows**: Download from https://www.postgresql.org/download/windows/
- **Linux**: `sudo apt-get install postgresql`

Start PostgreSQL:
```bash
# Mac
brew services start postgresql

# Linux
sudo systemctl start postgresql

# Windows
# Should start automatically
```

### Step 2: Create Database

```bash
# Create the database
createdb nts_dashboard

# Connect to verify
psql nts_dashboard

# Exit with \q
```

### Step 3: Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Initialize database schema
node scripts/init-db.js

# You should see: ✓ Database schema created successfully

# Start server (in new terminal tab)
npm run dev
# Expected output: ✓ Server running on http://localhost:5000
```

### Step 4: Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start React app (in new terminal tab)
npm start
# Should automatically open http://localhost:3000
```

## ✅ Verification

Visit in your browser:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api/health

You should see:
- Dashboard with empty cards (no data yet)
- Sidebar navigation working
- No error messages in console

## 📊 Loading Sample Data

The dashboard is ready to receive data. You can:

1. **Manually insert test data** into PostgreSQL:
```sql
INSERT INTO users (uuid, email, first_name, last_name, role, department)
VALUES 
  ('emp-001', 'john@nts.com', 'John', 'Kazembe', 'employee', 'Sales'),
  ('emp-002', 'amara@nts.com', 'Amara', 'Ndiaye', 'employee', 'Operations');
```

2. **Create a seed script** to populate demo data

3. **Connect real data sources** (email, WhatsApp, etc.) later

## 🔧 Troubleshooting

### Port Already in Use
```bash
# If port 5000 is in use, change in backend/.env
PORT=5001

# If port 3000 is in use, React will ask to use 3001
```

### PostgreSQL Connection Error
```bash
# Check if PostgreSQL is running
psql postgres

# Check connection string in backend/.env
DATABASE_URL=postgresql://postgres:password@localhost:5432/nts_dashboard
```

### Module Not Found Errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 📚 Next Phase - Integration

After you're comfortable with the dashboard:

1. **Email Integration**
   - Add cPanel credentials to connect email accounts
   - Set up email polling service

2. **WhatsApp Integration**
   - Get WhatsApp Business API key
   - Configure message listeners

3. **Authentication**
   - Add user login system
   - Role-based dashboard views

4. **Real-time Updates**
   - WebSocket for live notifications
   - Real-time email/message sync

## 🆘 Need Help?

Check these files:
- `backend/.env.example` - Configuration template
- `README.md` - Full documentation
- `backend/server.js` - API setup
- `frontend/src/App.js` - Frontend structure

---

**You're all set!** Your NTS Dashboard is ready to run. 🚀
