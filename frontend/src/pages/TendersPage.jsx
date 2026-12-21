import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/TendersPage.css';

const TendersPage = () => {
  const [tenders, setTenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('active');

  useEffect(() => {
    fetchTenders();
  }, [filterStatus]);

  const fetchTenders = async () => {
    try {
      setLoading(true);
      setTenders(generateMockTenders());
    } catch (error) {
      console.error('Error fetching tenders:', error);
      setTenders(generateMockTenders());
    } finally {
      setLoading(false);
    }
  };

  const generateMockTenders = () => [
    {
      id: 1,
      title: 'Enterprise Software License',
      company_name: 'GlobalTech Corp',
      status: 'active',
      complexity: 'high',
      due_date: '2026-02-28',
      bid_amount: 500000,
      bid_decision: 'pending'
    },
    {
      id: 2,
      title: 'Cloud Infrastructure Services',
      company_name: 'CloudMax Solutions',
      status: 'active',
      complexity: 'medium',
      due_date: '2026-02-15',
      bid_amount: 350000,
      bid_decision: 'bid'
    },
    {
      id: 3,
      title: 'Security Services Contract',
      company_name: 'SecureNet LLC',
      status: 'closed',
      complexity: 'high',
      due_date: '2026-01-31',
      bid_amount: 275000,
      bid_decision: 'no_bid'
    },
    {
      id: 4,
      title: 'Support & Maintenance Package',
      company_name: 'TechSupport Global',
      status: 'awarded',
      complexity: 'low',
      due_date: '2026-01-15',
      bid_amount: 180000,
      bid_decision: 'bid'
    }
  ];

  const getStatusColor = (status) => {
    const colors = {
      active: '#3498db',
      closed: '#95a5a6',
      awarded: '#2ed573',
      lost: '#e74c3c'
    };
    return colors[status] || '#7f8c8d';
  };

  if (loading) {
    return <div className="tenders-page loading">Loading tenders...</div>;
  }

  return (
    <div className="tenders-page">
      <div className="tenders-header">
        <h1>Tenders & Bids</h1>
        <div className="header-stats">
          <div className="stat">
            <span className="stat-label">Active Tenders</span>
            <span className="stat-value">{tenders.filter(t => t.status === 'active').length}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Total Bid Value</span>
            <span className="stat-value">${tenders.reduce((sum, t) => sum + (t.bid_amount || 0), 0).toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="tenders-filter">
        {['active', 'closed', 'awarded', 'lost'].map((status) => (
          <button
            key={status}
            className={`filter-btn ${filterStatus === status ? 'active' : ''}`}
            onClick={() => setFilterStatus(status)}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      <div className="tenders-table">
        <div className="table-header">
          <div className="col-title">Tender Title</div>
          <div className="col-company">Company</div>
          <div className="col-due">Due Date</div>
          <div className="col-amount">Bid Amount</div>
          <div className="col-status">Status</div>
          <div className="col-decision">Decision</div>
        </div>

        {tenders
          .filter((t) => filterStatus === 'all' || t.status === filterStatus)
          .map((tender) => (
            <div key={tender.id} className="table-row">
              <div className="col-title">
                <div className="title">{tender.title}</div>
                <div className="complexity">Complexity: {tender.complexity}</div>
              </div>
              <div className="col-company">{tender.company_name}</div>
              <div className="col-due">{new Date(tender.due_date).toLocaleDateString()}</div>
              <div className="col-amount">${tender.bid_amount?.toLocaleString()}</div>
              <div className="col-status">
                <span className="status-badge" style={{ background: getStatusColor(tender.status) }}>
                  {tender.status}
                </span>
              </div>
              <div className="col-decision">
                <span className={`decision-${tender.bid_decision}`}>
                  {tender.bid_decision === 'pending' ? '⏳' : tender.bid_decision === 'bid' ? '✓' : '✕'} {tender.bid_decision}
                </span>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};

export default TendersPage;
