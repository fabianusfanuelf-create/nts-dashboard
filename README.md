# Namibia Technology Solutions - Dashboard

A comprehensive centralized command center for managing all company operations including emails, WhatsApp messages, tenders, invoicing, and employee performance metrics.

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v14+)
- **PostgreSQL** (v12+)
- **npm** or **yarn**

### Setup & Installation

#### 1. Database Setup

```bash
# Create PostgreSQL database
createdb nts_dashboard

# Initialize database schema
cd backend
node scripts/init-db.js
```

#### 2. Backend Setup

```bash
cd backend
npm install

# Create .env file from template
cp .env.example .env

# Edit .env with your configuration
nano .env

# Start the backend server
npm run dev
# Server runs on http://localhost:5000
```

#### 3. Frontend Setup

```bash
cd frontend
npm install

# Start the React development server
npm start
# App runs on http://localhost:3000
```

## 📊 Features

### Admin Dashboard
- Executive overview with key metrics
- Total employees, pending emails, open tenders, outstanding invoices
- Employee performance summary
- Quick access buttons

### Email Management
- High priority email tracking
- Pending responses and follow-ups
- New sales notifications
- Email statistics and filters
- Draft email capability

### WhatsApp Management
- Message overview from "Approved Bids" group
- Priority-based filtering
- Real-time updates

### Tender Management
- Active tender tracking
- Due date monitoring
- Complexity assessment
- Supplier sourcing (15 suppliers per tender):
  - 3 Local (Namibia)
  - 3 South Africa
  - 3 Asia
  - 3 Europe
  - 3 Americas
- Compliance documentation checklist

### Invoicing & Quotes
- Invoice creation and tracking
- Quote management
- Payment status monitoring
- Outstanding amount tracking
- Collection rate metrics

### Performance Metrics
- Employee performance scoring
- Multiple KPIs per employee
- Historical tracking
- Visual progress indicators

## 🏗️ Architecture

```
nts-dashboard/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── scripts/
│   │   └── init-db.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Header.js
    │   │   ├── Sidebar.js
    │   │   ├── StatCard.js
    │   │   └── EmployeeList.js
    │   ├── pages/
    │   │   ├── AdminDashboard.js
    │   │   └── EmailDashboard.js
    │   ├── App.js
    │   └── index.js
    └── package.json
```

## 🔌 API Endpoints

### Dashboard
- `GET /api/dashboard/overview` - Get dashboard statistics
- `GET /api/employees` - Get all employees
- `GET /api/employees/:id/dashboard` - Get employee dashboard

### Emails
- `GET /api/emails` - Get all emails
- `GET /api/emails/stats` - Get email statistics

### Tenders
- `GET /api/tenders` - Get active tenders

### Invoices
- `GET /api/invoices` - Get all invoices
- `GET /api/invoices/stats` - Get invoice statistics

## 🔐 Security Notes

- Change default JWT_SECRET in .env
- Use environment variables for sensitive data
- Implement authentication before production
- Add HTTPS in production

## 📝 Environment Variables

```
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/nts_dashboard
JWT_SECRET=your_secret_key
CORS_ORIGIN=http://localhost:3000
```

## 🚢 Deployment

### Production Build

```bash
# Frontend
cd frontend
npm run build
# Creates optimized build in build/ directory

# Backend
# Deploy to your hosting (Heroku, AWS, DigitalOcean, etc.)
```

## 📈 Next Steps

1. **Connect Real Data Sources**
   - Integrate with cPanel for email sync
   - Connect WhatsApp Business API
   - Link Microsoft 365

2. **Add Authentication**
   - User login system
   - Role-based access control
   - JWT token management

3. **Enhance Features**
   - Real-time notifications
   - Email drafting and sending
   - Tender bidding workflow
   - Invoice payment processing

4. **Performance Optimization**
   - Database indexing
   - Caching strategy
   - API pagination
   - Code splitting

## 🤝 Support & Maintenance

For issues or feature requests, create a GitHub issue or contact the development team.

## 📄 License

Proprietary - Namibia Technology Solutions

---

**Version:** 1.0.0  
**Last Updated:** 2024  
**Status:** Development
