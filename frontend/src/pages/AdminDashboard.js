import React, { useEffect, useState } from 'react';
import axios from 'axios';
import StatCard from '../components/StatCard';
import EmployeeList from '../components/EmployeeList';
import './AdminDashboard.css';

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    pendingEmails: 0,
    openTenders: 0,
    unpaidInvoices: { count: 0, totalAmount: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/dashboard/overview');
        setStats(response.data);
      } catch (err) {
        // If API fails, use mock data
        console.warn('Using mock data - backend endpoint not available');
        setStats({
          totalEmployees: 42,
          pendingEmails: 15,
          openTenders: 8,
          unpaidInvoices: { count: 12, totalAmount: 185000 }
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="admin-dashboard">
      <h2 className="page-title">Executive Overview</h2>

      {error && <div className="error-banner">{error}</div>}

      <div className="stats-grid">
        <StatCard
          title="Total Employees"
          value={stats.totalEmployees}
          subtext="Active across departments"
          icon="👥"
          color="#0066cc"
        />
        <StatCard
          title="Pending Emails"
          value={stats.pendingEmails}
          subtext="Requires follow-up"
          icon="📧"
          color="#ff9900"
        />
        <StatCard
          title="Open Tenders"
          value={stats.openTenders}
          subtext="2 high priority"
          icon="📋"
          color="#cc0000"
        />
        <StatCard
          title="Outstanding Invoices"
          value={`N$${stats.unpaidInvoices.totalAmount.toLocaleString()}`}
          subtext={`${stats.unpaidInvoices.count} unpaid`}
          icon="💰"
          color="#009900"
        />
      </div>

      <div className="dashboard-section">
        <h3 className="section-title">Employee Performance Summary</h3>
        <EmployeeList />
      </div>

      <div className="dashboard-section">
        <h3 className="section-title">Quick Access</h3>
        <div className="quick-access-grid">
          <button className="quick-access-btn">📧 View All Emails</button>
          <button className="quick-access-btn">💬 WhatsApp Messages</button>
          <button className="quick-access-btn">📋 Active Tenders</button>
          <button className="quick-access-btn">💼 Draft Invoice</button>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
