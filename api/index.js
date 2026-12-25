const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'API is running on Vercel',
    timestamp: new Date().toISOString()
  });
});

// Placeholder routes - import from backend as needed
app.get('/api/tenders/list', (req, res) => {
  res.json({ data: [], message: 'Connect to production database' });
});

module.exports = app;
