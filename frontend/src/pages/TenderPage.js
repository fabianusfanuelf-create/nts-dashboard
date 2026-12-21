import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/TenderPage.css';

export default function TenderPage() {
  const [activeTab, setActiveTab] = useState('available');
  const [tenders, setTenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterComplexity, setFilterComplexity] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTender, setSelectedTender] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState('namibia');
  const [selectedSuppliers, setSelectedSuppliers] = useState([]);

  const [awardedTenders, setAwardedTenders] = useState([
    {
      id: 'PO-001',
      tenderName: 'Office Equipment Supply',
      company: 'Government Ministry',
      poNumber: 'PO-2026-10001',
      poDate: '2026-10-15',
      amount: 45000,
      awardedAmount: 42500,
      supplier: 'Namibia Equipment Supply Co.',
      poStatus: 'In Progress',
      deliveryProgress: 65,
      expectedDelivery: '2026-11-15',
      items: [
        { description: 'Office Chairs (50)', quantity: 50, delivered: 35, unitPrice: 450 },
        { description: 'Desks (30)', quantity: 30, delivered: 20, unitPrice: 650 },
        { description: 'Filing Cabinets (20)', quantity: 20, delivered: 15, unitPrice: 200 },
      ],
    },
    {
      id: 'PO-002',
      tenderName: 'IT Infrastructure Equipment',
      company: 'Corporate Client',
      poNumber: 'PO-2026-10002',
      poDate: '2026-09-20',
      amount: 125000,
      awardedAmount: 120000,
      supplier: 'Johannesburg Tech Solutions',
      poStatus: 'Delayed',
      deliveryProgress: 40,
      expectedDelivery: '2026-11-30',
      items: [
        { description: 'Server Equipment', quantity: 5, delivered: 2, unitPrice: 18000 },
        { description: 'Network Switches', quantity: 10, delivered: 4, unitPrice: 2500 },
        { description: 'Security Systems', quantity: 3, delivered: 1, unitPrice: 8000 },
      ],
    },
    {
      id: 'PO-003',
      tenderName: 'Construction Materials',
      company: 'Building Contractor',
      poNumber: 'PO-2026-10003',
      poDate: '2026-10-01',
      amount: 80000,
      awardedAmount: 78000,
      supplier: 'SA Industrial Group',
      poStatus: 'Completed',
      deliveryProgress: 100,
      expectedDelivery: '2026-10-28',
      items: [
        { description: 'Cement (500 tons)', quantity: 500, delivered: 500, unitPrice: 80 },
        { description: 'Steel Bars (100 tons)', quantity: 100, delivered: 100, unitPrice: 350 },
        { description: 'Bricks (50000)', quantity: 50000, delivered: 50000, unitPrice: 1.20 },
      ],
    },
  ]);

  const suppliers = {
    namibia: [
      { id: 1, name: 'Namibia Equipment Supply Co.', rating: 4.8, specialties: ['Equipment', 'Services'], leadTime: '2-3 days', experience: '15 years' },
      { id: 2, name: 'Local Tech Solutions', rating: 4.5, specialties: ['Tech Services', 'Support'], leadTime: '1-2 days', experience: '8 years' },
      { id: 3, name: 'Windhoek Industrial Supply', rating: 4.6, specialties: ['Industrial Equipment', 'Parts'], leadTime: '3-5 days', experience: '12 years' },
    ],
    southAfrica: [
      { id: 4, name: 'SA Industrial Group', rating: 4.9, specialties: ['Industrial Equipment', 'Services'], leadTime: '5-7 days', experience: '20 years' },
      { id: 5, name: 'Johannesburg Tech Solutions', rating: 4.7, specialties: ['Technology', 'Integration'], leadTime: '5-10 days', experience: '10 years' },
      { id: 6, name: 'Cape Town Logistics', rating: 4.4, specialties: ['Logistics', 'Distribution'], leadTime: '7-14 days', experience: '18 years' },
    ],
    asia: [
      { id: 7, name: 'China Manufacturing Ltd', rating: 4.7, specialties: ['Manufacturing', 'Bulk Orders'], leadTime: '20-30 days', experience: '25 years' },
      { id: 8, name: 'India Tech Solutions', rating: 4.6, specialties: ['Software', 'Services'], leadTime: '10-14 days', experience: '12 years' },
      { id: 9, name: 'Singapore Logistics Hub', rating: 4.8, specialties: ['Logistics', 'Distribution'], leadTime: '15-20 days', experience: '15 years' },
    ],
    europe: [
      { id: 10, name: 'German Engineering GmbH', rating: 4.9, specialties: ['High-Tech Equipment', 'Engineering'], leadTime: '20-25 days', experience: '30 years' },
      { id: 11, name: 'UK Industrial Solutions', rating: 4.7, specialties: ['Industrial Services', 'Maintenance'], leadTime: '15-20 days', experience: '22 years' },
      { id: 12, name: 'Netherlands Supply Chain', rating: 4.8, specialties: ['Supply Chain', 'Logistics'], leadTime: '10-15 days', experience: '18 years' },
    ],
    america: [
      { id: 13, name: 'USA Tech Corporation', rating: 4.9, specialties: ['Technology', 'Innovation'], leadTime: '10-15 days', experience: '28 years' },
      { id: 14, name: 'Canadian Industrial Supply', rating: 4.8, specialties: ['Industrial Equipment', 'Parts'], leadTime: '8-12 days', experience: '20 years' },
      { id: 15, name: 'Brazil Services LLC', rating: 4.6, specialties: ['Services', 'Labor'], leadTime: '12-18 days', experience: '14 years' },
    ],
  };

  useEffect(() => {
    fetchTenders();
  }, []);

  const fetchTenders = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('authToken');
      const headers = { Authorization: `Bearer ${token}` };
      const res = await axios.get('/api/tenders', { headers });
      setTenders(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch tenders');
    } finally {
      setLoading(false);
    }
  };

  const filteredTenders = tenders.filter((tender) => {
    const matchesSearch =
      tender.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tender.company_name.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesComplexity = filterComplexity === 'all' || tender.complexity === filterComplexity;

    return matchesSearch && matchesComplexity;
  });

  const getComplexityColor = (complexity) => {
    switch(complexity?.toLowerCase()) {
      case 'high': return '#c33';
      case 'medium': return '#ff9800';
      case 'low': return '#4caf50';
      default: return '#999';
    }
  };

  const daysUntilDue = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diff = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const getUrgency = (days) => {
    if (days <= 3) return { label: 'Urgent', color: '#c33' };
    if (days <= 7) return { label: 'Soon', color: '#ff9800' };
    return { label: 'On Track', color: '#4caf50' };
  };

  if (loading) return <div className="loading">Loading tenders...</div>;

  return (
    <div className="tender-page">
      <div className="page-header">
        <h1>Tender Management</h1>
        <p>Browse active tenders and manage supplier sourcing</p>
      </div>

      <div className="tender-controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by tender title or company..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>

        <div className="filters">
          <select
            value={filterComplexity}
            onChange={(e) => setFilterComplexity(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Complexity Levels</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <button
            onClick={() => {
              setSearchQuery('');
              setFilterComplexity('all');
            }}
            className="reset-btn"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="tender-tabs">
        <button
          className={`tab-btn ${activeTab === 'available' ? 'active' : ''}`}
          onClick={() => setActiveTab('available')}
        >
          📋 Available Tenders ({tenders.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'awarded' ? 'active' : ''}`}
          onClick={() => setActiveTab('awarded')}
        >
          ✓ Awarded Tenders & POs ({awardedTenders.length})
        </button>
      </div>

      {activeTab === 'available' && (
        <div className="results-info">
          Showing <strong>{filteredTenders.length}</strong> of <strong>{tenders.length}</strong> tenders
        </div>
      )}

      {error && <div className="error-message">{error}</div>}

      {activeTab === 'available' && (
      <div className="tender-grid">
        {filteredTenders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <p>No tenders match your search</p>
          </div>
        ) : (
          filteredTenders.map((tender) => {
            const days = daysUntilDue(tender.due_date);
            const urgency = getUrgency(days);

            return (
              <div key={tender.uuid} className="tender-card">
                <div className="tender-header">
                  <h3 className="tender-title">{tender.title}</h3>
                  <span
                    className="complexity-badge"
                    style={{ backgroundColor: getComplexityColor(tender.complexity) }}
                  >
                    {tender.complexity}
                  </span>
                </div>

                <div className="tender-body">
                  <div className="company-info">
                    <span className="label">Company:</span>
                    <span className="value">{tender.company_name}</span>
                  </div>

                  <div className="tender-info-row">
                    <div className="info-item">
                      <span className="label">Due Date:</span>
                      <span className="value">
                        {new Date(tender.due_date).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="info-item">
                      <span className="label">Days Remaining:</span>
                      <span
                        className="value"
                        style={{ color: urgency.color, fontWeight: 600 }}
                      >
                        {days} days
                      </span>
                    </div>
                  </div>

                  <div className="tender-status">
                    <span
                      className="urgency-badge"
                      style={{ backgroundColor: urgency.color }}
                    >
                      {urgency.label}
                    </span>
                    <span className="status-badge active">Active</span>
                  </div>
                </div>

                <div className="tender-footer">
                  <button
                    className="action-btn"
                    onClick={() => {
                      setSelectedTender(tender);
                      setShowModal(true);
                      setSelectedRegion('namibia');
                      setSelectedSuppliers([]);
                    }}
                  >
                    View Details
                  </button>
                  <button
                    className="action-btn primary"
                    onClick={() => {
                      setSelectedTender(tender);
                      setShowModal(true);
                      setSelectedRegion('namibia');
                      setSelectedSuppliers([]);
                    }}
                  >
                    Source Supplier
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
      )}

      {activeTab === 'awarded' && (
      <div className="awarded-tenders">
        {awardedTenders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <p>No awarded tenders with purchase orders</p>
          </div>
        ) : (
          awardedTenders.map(po => {
            const statusColor = po.poStatus === 'Completed' ? '#28a745' : po.poStatus === 'Delayed' ? '#ff9800' : '#0066cc';
            const totalDelivered = po.items.reduce((sum, item) => sum + item.delivered, 0);
            const totalQuantity = po.items.reduce((sum, item) => sum + item.quantity, 0);

            return (
              <div key={po.id} className="po-card">
                <div className="po-header">
                  <div className="po-info">
                    <h3>{po.tenderName}</h3>
                    <p className="po-number">PO: {po.poNumber}</p>
                  </div>
                  <span className="po-status-badge" style={{ backgroundColor: statusColor }}>
                    {po.poStatus}
                  </span>
                </div>

                <div className="po-details">
                  <div className="detail-row">
                    <span className="label">Company:</span>
                    <span className="value">{po.company}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Supplier:</span>
                    <span className="value">{po.supplier}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">PO Date:</span>
                    <span className="value">{new Date(po.poDate).toLocaleDateString()}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Amount:</span>
                    <span className="value">${po.awardedAmount.toLocaleString()} / ${po.amount.toLocaleString()}</span>
                  </div>
                </div>

                <div className="po-progress">
                  <div className="progress-header">
                    <span>Delivery Progress</span>
                    <span className="progress-text">{po.deliveryProgress}% ({totalDelivered}/{totalQuantity} items)</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${po.deliveryProgress}%` }}></div>
                  </div>
                  <p className="expected-date">Expected Delivery: {new Date(po.expectedDelivery).toLocaleDateString()}</p>
                </div>

                <div className="po-items">
                  <h4>Items</h4>
                  <div className="items-table">
                    <div className="items-header">
                      <div className="col-description">Description</div>
                      <div className="col-qty">Qty</div>
                      <div className="col-delivered">Delivered</div>
                      <div className="col-remaining">Remaining</div>
                      <div className="col-price">Unit Price</div>
                    </div>
                    {po.items.map((item, idx) => (
                      <div key={idx} className="items-row">
                        <div className="col-description">{item.description}</div>
                        <div className="col-qty">{item.quantity}</div>
                        <div className="col-delivered">
                          <span className="badge delivered">{item.delivered}</span>
                        </div>
                        <div className="col-remaining">
                          <span className="badge remaining">{item.quantity - item.delivered}</span>
                        </div>
                        <div className="col-price">${item.unitPrice.toLocaleString()}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="po-actions">
                  <button className="btn-track">📍 Track Shipment</button>
                  <button className="btn-invoice">📄 Generate Invoice</button>
                  <button className="btn-contact-supplier">📞 Contact Supplier</button>
                </div>
              </div>
            );
          })
        )}
      </div>
      )}

      {showModal && selectedTender && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedTender.title}</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <div className="modal-body">
              <div className="detail-section">
                <h3>Tender Information</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="label">Company:</span>
                    <span className="value">{selectedTender.company_name}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Due Date:</span>
                    <span className="value">{new Date(selectedTender.due_date).toLocaleDateString()}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Budget:</span>
                    <span className="value">${selectedTender.budget?.toLocaleString() || 'N/A'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Complexity:</span>
                    <span
                      className="value"
                      style={{
                        color: getComplexityColor(selectedTender.complexity),
                        fontWeight: 600
                      }}
                    >
                      {selectedTender.complexity}
                    </span>
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h3>Description</h3>
                <p className="description">{selectedTender.description || 'No description provided'}</p>
              </div>

              <div className="detail-section">
                <h3>Requirements</h3>
                <ul className="requirements-list">
                  {selectedTender.requirements ? (
                    selectedTender.requirements.split(';').map((req, idx) => (
                      <li key={idx}>{req.trim()}</li>
                    ))
                  ) : (
                    <li>No specific requirements listed</li>
                  )}
                </ul>
              </div>

              <div className="detail-section">
                <h3>Available Suppliers by Region</h3>
                <div className="region-tabs">
                  <button
                    className={`region-tab ${selectedRegion === 'namibia' ? 'active' : ''}`}
                    onClick={() => setSelectedRegion('namibia')}
                  >
                    🇳🇦 Namibia
                  </button>
                  <button
                    className={`region-tab ${selectedRegion === 'southAfrica' ? 'active' : ''}`}
                    onClick={() => setSelectedRegion('southAfrica')}
                  >
                    🇿🇦 South Africa
                  </button>
                  <button
                    className={`region-tab ${selectedRegion === 'asia' ? 'active' : ''}`}
                    onClick={() => setSelectedRegion('asia')}
                  >
                    🌏 Asia
                  </button>
                  <button
                    className={`region-tab ${selectedRegion === 'europe' ? 'active' : ''}`}
                    onClick={() => setSelectedRegion('europe')}
                  >
                    🌍 Europe
                  </button>
                  <button
                    className={`region-tab ${selectedRegion === 'america' ? 'active' : ''}`}
                    onClick={() => setSelectedRegion('america')}
                  >
                    🌎 America
                  </button>
                </div>

                <div className="suppliers-list">
                  {suppliers[selectedRegion].map(supplier => (
                    <div key={supplier.id} className="supplier-card">
                      <div className="supplier-header">
                        <h4 className="supplier-name">{supplier.name}</h4>
                        <div className="supplier-rating">
                          <span className="stars">⭐ {supplier.rating}</span>
                        </div>
                      </div>

                      <div className="supplier-details">
                        <div className="detail-row">
                          <span className="label">Specialties:</span>
                          <div className="specialties">
                            {supplier.specialties.map((spec, idx) => (
                              <span key={idx} className="specialty-badge">{spec}</span>
                            ))}
                          </div>
                        </div>
                        <div className="detail-row">
                          <span className="label">Lead Time:</span>
                          <span className="value">{supplier.leadTime}</span>
                        </div>
                        <div className="detail-row">
                          <span className="label">Experience:</span>
                          <span className="value">{supplier.experience}</span>
                        </div>
                      </div>

                      <div className="supplier-actions">
                        <button
                          className={`btn-select ${selectedSuppliers.includes(supplier.id) ? 'selected' : ''}`}
                          onClick={() => {
                            if (selectedSuppliers.includes(supplier.id)) {
                              setSelectedSuppliers(selectedSuppliers.filter(id => id !== supplier.id));
                            } else {
                              setSelectedSuppliers([...selectedSuppliers, supplier.id]);
                            }
                          }}
                        >
                          {selectedSuppliers.includes(supplier.id) ? '✓ Selected' : 'Select Supplier'}
                        </button>
                        <button className="btn-contact">Contact</button>
                      </div>
                    </div>
                  ))}
                </div>

                {selectedSuppliers.length > 0 && (
                  <div className="selected-summary">
                    <p>Selected {selectedSuppliers.length} supplier(s) for this tender</p>
                    <button
                      className="btn-request-quote"
                      onClick={() => {
                        alert(`Request for quote sent to ${selectedSuppliers.length} selected supplier(s)`);
                        setShowModal(false);
                      }}
                    >
                      📧 Request Quotes from Selected Suppliers
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
