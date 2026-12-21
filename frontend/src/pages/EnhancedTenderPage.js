import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/EnhancedTenderPage.css';

export default function EnhancedTenderPage() {
  const [activeTab, setActiveTab] = useState('available');
  const [tenders, setTenders] = useState([]);
  const [selectedTender, setSelectedTender] = useState(null);
  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showEmailDraft, setShowEmailDraft] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);

  useEffect(() => {
    fetchTenders();
  }, []);

  const demoTenders = [
    {
      id: 1,
      title: 'Cloud Infrastructure Implementation',
      description: 'We need a comprehensive cloud infrastructure setup with hybrid cloud solution. Must include AWS setup, security hardening, and 24/7 monitoring.',
      status: 'Active',
      budget: '$75,000',
      requirements: {
        specialties: ['Cloud Services', 'Infrastructure', 'Security'],
        timeline: '90 days'
      },
      recommendedSuppliers: {
        namibia: [
          { id: 'na-1', name: 'Namibian Business Solutions', country: 'Namibia', rating: 4.8, experience: '15 years', leadTime: '2-3 days', expertise: ['IT', 'Consulting', 'Infrastructure'], relevanceScore: 72 }
        ],
        southafrica: [
          { id: 'sa-1', name: 'Johannesburg Tech Hub', country: 'South Africa', rating: 4.9, experience: '20 years', leadTime: '2-4 days', expertise: ['Enterprise Software', 'Consulting', 'Cloud'], relevanceScore: 88 }
        ],
        asia: [
          { id: 'asia-2', name: 'Singapore Tech Solutions', country: 'Singapore', rating: 4.8, experience: '16 years', leadTime: '5-7 days', expertise: ['Software', 'IT Services', 'Consulting'], relevanceScore: 82 }
        ],
        europe: [
          { id: 'eu-1', name: 'Berlin Engineering Solutions', country: 'Germany', rating: 4.9, experience: '22 years', leadTime: '10-14 days', expertise: ['Engineering', 'Manufacturing', 'Quality Assurance'], relevanceScore: 75 }
        ],
        america: [
          { id: 'usa-1', name: 'New York Tech Corporation', country: 'USA', rating: 4.9, experience: '25 years', leadTime: '2-3 days', expertise: ['Enterprise Solutions', 'Cloud', 'AI/ML'], relevanceScore: 85 }
        ]
      }
    },
    {
      id: 2,
      title: 'Website & Mobile App Development',
      description: 'Complete redesign and development of company website plus mobile app. Need modern UI/UX, responsive design, and e-commerce integration.',
      status: 'Active',
      budget: '$45,000',
      requirements: {
        specialties: ['Design', 'Web Development', 'Mobile Apps'],
        timeline: '120 days'
      },
      recommendedSuppliers: {
        namibia: [
          { id: 'na-2', name: 'African Tech Innovations', country: 'Namibia', rating: 4.7, experience: '12 years', leadTime: '3-5 days', expertise: ['Software Development', 'Cloud Services', 'AI'], relevanceScore: 68 }
        ],
        southafrica: [
          { id: 'sa-2', name: 'Cape Digital Solutions', country: 'South Africa', rating: 4.8, experience: '14 years', leadTime: '3-5 days', expertise: ['Web Development', 'Mobile Apps', 'Design'], relevanceScore: 90 }
        ],
        asia: [
          { id: 'asia-3', name: 'Delhi Business Services', country: 'India', rating: 4.6, experience: '12 years', leadTime: '3-5 days', expertise: ['IT Services', 'Support', 'Consulting'], relevanceScore: 65 }
        ],
        europe: [
          { id: 'eu-3', name: 'Paris Creative Studios', country: 'France', rating: 4.7, experience: '15 years', leadTime: '5-7 days', expertise: ['Design', 'Marketing', 'Branding'], relevanceScore: 78 }
        ],
        america: [
          { id: 'usa-2', name: 'Silicon Valley Innovations', country: 'USA', rating: 4.8, experience: '18 years', leadTime: '1-2 days', expertise: ['Software', 'Startups', 'Technology'], relevanceScore: 87 }
        ]
      }
    },
    {
      id: 3,
      title: 'Manufacturing Equipment Supply',
      description: 'Procurement of industrial manufacturing equipment including CNC machines, hydraulic presses, and testing equipment.',
      status: 'Active',
      budget: '$250,000',
      requirements: {
        specialties: ['Manufacturing', 'Equipment', 'Logistics'],
        timeline: '180 days'
      },
      recommendedSuppliers: {
        namibia: [
          { id: 'na-3', name: 'Desert Energy Solutions', country: 'Namibia', rating: 4.6, experience: '10 years', leadTime: '5-7 days', expertise: ['Energy', 'Solar', 'Infrastructure'], relevanceScore: 60 }
        ],
        southafrica: [
          { id: 'sa-3', name: 'South African Manufacturing Co', country: 'South Africa', rating: 4.7, experience: '25 years', leadTime: '7-10 days', expertise: ['Manufacturing', 'Equipment', 'Logistics'], relevanceScore: 92 }
        ],
        asia: [
          { id: 'asia-1', name: 'Shanghai Global Tech', country: 'China', rating: 4.7, experience: '18 years', leadTime: '15-21 days', expertise: ['Electronics', 'Manufacturing', 'Hardware'], relevanceScore: 85 }
        ],
        europe: [
          { id: 'eu-2', name: 'London Business Consulting', country: 'United Kingdom', rating: 4.8, experience: '20 years', leadTime: '3-5 days', expertise: ['Consulting', 'Business Strategy', 'Finance'], relevanceScore: 70 }
        ],
        america: [
          { id: 'usa-3', name: 'Texas Manufacturing Group', country: 'USA', rating: 4.7, experience: '20 years', leadTime: '5-7 days', expertise: ['Manufacturing', 'Equipment', 'Supply Chain'], relevanceScore: 88 }
        ]
      }
    }
  ];

  const fetchTenders = async () => {
    try {
      const response = await axios.get('/api/tenders');
      setTenders(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching tenders:', error);
      // Fall back to demo tenders if API fails
      setTenders(demoTenders);
      setLoading(false);
    }
  };

  const handleTenderClick = (tender) => {
    setSelectedTender(tender);
    setShowSupplierModal(true);
  };

  const handleRequestQuote = (supplier) => {
    setSelectedSupplier(supplier);
    setShowEmailDraft(true);
  };

  const generateEmailDraft = () => {
    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const specialties = selectedTender.requirements?.specialties?.join(', ') || 'N/A';

    return `Subject: Request for Quote - ${selectedTender.title}

Dear ${selectedSupplier.name} Team,

I hope this email finds you well.

We are seeking quotation for the following tender opportunity:

**TENDER DETAILS:**
Tender Title: ${selectedTender.title}
Description: ${selectedTender.description}

Required Services/Specialties:
${selectedTender.requirements?.specialties?.map(s => `  • ${s}`).join('\n') || '  • Please refer to description above'}

Budget: ${selectedTender.budget}
Timeline: ${selectedTender.requirements?.timeline || 'To be discussed'}
Your Relevance Match Score: ${selectedSupplier.relevanceScore.toFixed(0)}%

**ABOUT YOUR COMPANY:**
Company: ${selectedSupplier.name}
Country: ${selectedSupplier.country}
Years of Experience: ${selectedSupplier.experience}
Rating: ${selectedSupplier.rating}/5 ⭐
Lead Time: ${selectedSupplier.leadTime}

Your Expertise Areas: ${selectedSupplier.expertise?.join(', ') || 'N/A'}

**REQUEST:**
We are interested in receiving a detailed quotation from your company for the above project. Please provide:
  1. Proposed solution approach and timeline
  2. Itemized cost breakdown
  3. Project team and key personnel details
  4. References from similar projects
  5. Any additional value-adds or recommendations

Please send your quotation by: [INSERT DEADLINE DATE]

If you have any questions or need further clarification, please don't hesitate to contact us.

Thank you for your interest. We look forward to your proposal.

Best regards,

Namibia Technology Solutions (NTS)
[Your Contact Information]
[Your Phone Number]
[Your Email]

---
Date: ${today}`;
  };

  const copyToClipboard = () => {
    const draft = generateEmailDraft();
    navigator.clipboard.writeText(draft).then(() => {
      alert('Email draft copied to clipboard! You can now paste it into your email client.');
    });
  };

  const SupplierCard = ({ supplier }) => (
    <div className="supplier-card">
      <div className="supplier-header">
        <h4>{supplier.name}</h4>
        <span className="relevance-score">{supplier.relevanceScore.toFixed(0)}% Match</span>
      </div>
      <div className="supplier-details">
        <p><strong>Country:</strong> {supplier.country}</p>
        <p><strong>Experience:</strong> {supplier.experience}</p>
        <p><strong>Lead Time:</strong> {supplier.leadTime}</p>
        <div className="supplier-rating">
          <span className="rating-stars">{'⭐'.repeat(Math.floor(supplier.rating))}</span>
          <span className="rating-value">{supplier.rating}</span>
        </div>
      </div>
      <div className="supplier-expertise">
        <strong>Expertise:</strong>
        <div className="expertise-tags">
          {supplier.expertise.map((exp, idx) => (
            <span key={idx} className="expertise-tag">{exp}</span>
          ))}
        </div>
      </div>
      <button
        className="btn-request-quote"
        onClick={() => handleRequestQuote(supplier)}
      >
        📧 Request Quote
      </button>
    </div>
  );

  if (loading) {
    return <div className="enhanced-tender-page"><p>Loading tenders...</p></div>;
  }

  const awardedTenders = [
    {
      id: 'po-1',
      title: 'Cloud Infrastructure Setup - NTS Namibia',
      description: 'Implementation of enterprise cloud infrastructure with hybrid setup including AWS and on-premise solutions. Requires expertise in cloud architecture, security, and compliance.',
      status: 'In Progress',
      poNumber: 'PO-2024-001',
      supplier: 'Johannesburg Tech Hub',
      budget: '$45,000',
      completionDate: '2024-12-30',
      progress: 65,
      requirements: {
        specialties: ['Cloud Services', 'Infrastructure', 'Security']
      }
    },
    {
      id: 'po-2',
      title: 'Website Redesign Project',
      description: 'Complete redesign of company website including UI/UX improvements, mobile optimization, and e-commerce integration.',
      status: 'Planning',
      poNumber: 'PO-2024-002',
      supplier: 'Cape Digital Solutions',
      budget: '$28,000',
      completionDate: '2025-02-28',
      progress: 25,
      requirements: {
        specialties: ['Design', 'Web Development', 'Mobile Apps']
      }
    },
    {
      id: 'po-3',
      title: 'ERP System Implementation',
      description: 'Implementation of enterprise resource planning system with modules for finance, HR, and supply chain.',
      status: 'In Progress',
      poNumber: 'PO-2024-003',
      supplier: 'New York Tech Corporation',
      budget: '$120,000',
      completionDate: '2025-05-31',
      progress: 45,
      requirements: {
        specialties: ['Enterprise Software', 'Consulting', 'Integration']
      }
    }
  ];

  return (
    <div className="enhanced-tender-page">
      <div className="page-header">
        <h1>Tender Management</h1>
        <p>Manage tender opportunities and awarded purchase orders</p>
      </div>

      <div className="tabs-container">
        <div className="tabs">
          <button
            className={`tab-button ${activeTab === 'available' ? 'active' : ''}`}
            onClick={() => setActiveTab('available')}
          >
            Available Tenders
          </button>
          <button
            className={`tab-button ${activeTab === 'awarded' ? 'active' : ''}`}
            onClick={() => setActiveTab('awarded')}
          >
            Awarded Tenders & POs
          </button>
        </div>
      </div>

      {activeTab === 'available' && (
      <div>
        <div className="section-header">
          <h2>Find the best suppliers for your tenders based on AI analysis</h2>
        </div>

      <div className="tenders-grid">
        {tenders.map((tender) => (
          <div key={tender.id} className="tender-card-enhanced">
            <div className="tender-header-enhanced">
              <h3>{tender.title}</h3>
              <span className="tender-status">{tender.status || 'Active'}</span>
            </div>

            <p className="tender-description">{tender.description.substring(0, 150)}...</p>

            {tender.requirements && (
              <div className="tender-requirements">
                <strong>Required Services:</strong>
                <div className="requirement-tags">
                  {tender.requirements.specialties.map((spec, idx) => (
                    <span key={idx} className="requirement-tag">{spec}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="tender-meta">
              <p><strong>Budget:</strong> {tender.budget || 'Not specified'}</p>
              <p><strong>Timeline:</strong> {tender.requirements?.timeline || 'Not specified'}</p>
            </div>

            <div className="supplier-preview">
              <strong>Top Supplier Matches:</strong>
              <div className="top-suppliers">
                {tender.recommendedSuppliers && Object.values(tender.recommendedSuppliers).flat().slice(0, 3).map((supplier) => (
                  <span key={supplier.id} className="top-supplier-badge">
                    {supplier.name.split(' ')[0]} • {supplier.relevanceScore.toFixed(0)}%
                  </span>
                ))}
              </div>
            </div>

            <button
              className="btn-view-suppliers"
              onClick={() => handleTenderClick(tender)}
            >
              👥 View All {tender.recommendedSuppliers ? Object.values(tender.recommendedSuppliers).flat().length : 0} Suppliers
            </button>
          </div>
        ))}
      </div>
      </div>
      )}

      {activeTab === 'awarded' && (
      <div>
        <div className="section-header">
          <h2>Awarded Tenders - Purchase Orders in Progress</h2>
        </div>

        <div className="awarded-tenders-grid">
          {awardedTenders.map((tender) => (
            <div key={tender.id} className="awarded-tender-card">
              <div className="po-header">
                <div>
                  <h3>{tender.title}</h3>
                  <p className="po-number">PO: {tender.poNumber}</p>
                </div>
                <span className={`po-status ${tender.status.toLowerCase().replace(' ', '-')}`}>
                  {tender.status}
                </span>
              </div>

              <div className="po-details">
                <p><strong>Awarded to:</strong> {tender.supplier}</p>
                <p><strong>Budget:</strong> {tender.budget}</p>
                <p><strong>Completion Target:</strong> {tender.completionDate}</p>
              </div>

              <div className="progress-section">
                <div className="progress-label">
                  <span>Project Progress</span>
                  <span className="progress-percent">{tender.progress}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${tender.progress}%` }}></div>
                </div>
              </div>

              <p className="po-description">{tender.description}</p>

              <div className="po-actions">
                <button className="btn-view-details">📋 View Details</button>
                <button className="btn-update-status">✏️ Update Status</button>
                <button className="btn-contact-supplier">📞 Contact Supplier</button>
              </div>
            </div>
          ))}
        </div>
      </div>
      )}

      {showSupplierModal && selectedTender && (
        <div className="modal-overlay" onClick={() => setShowSupplierModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedTender.title}</h2>
              <button className="btn-close" onClick={() => setShowSupplierModal(false)}>✕</button>
            </div>

            <div className="modal-body">
              <div className="tender-info">
                <p><strong>Description:</strong> {selectedTender.description}</p>
                {selectedTender.requirements && (
                  <div>
                    <strong>Requirements:</strong>
                    <ul>
                      {selectedTender.requirements.specialties.map((spec, idx) => (
                        <li key={idx}>{spec}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="suppliers-section">
                <h3>Recommended Suppliers by Region</h3>

                {selectedTender.recommendedSuppliers && Object.entries(selectedTender.recommendedSuppliers).map(([region, suppliers]) => (
                  <div key={region} className="region-suppliers">
                    <h4>{region.toUpperCase()}</h4>
                    <div className="suppliers-grid">
                      {suppliers.map((supplier) => (
                        <SupplierCard key={supplier.id} supplier={supplier} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {showEmailDraft && selectedSupplier && selectedTender && (
        <div className="modal-overlay" onClick={() => setShowEmailDraft(false)}>
          <div className="email-draft-modal" onClick={(e) => e.stopPropagation()}>
            <div className="email-draft-header">
              <h2>📧 Quote Request Email Draft</h2>
              <p className="email-draft-subtitle">To: {selectedSupplier.name}</p>
              <button className="btn-close" onClick={() => setShowEmailDraft(false)}>✕</button>
            </div>

            <div className="email-draft-body">
              <div className="email-content">
                <pre>{generateEmailDraft()}</pre>
              </div>
            </div>

            <div className="email-draft-actions">
              <button className="btn-copy-email" onClick={copyToClipboard}>
                📋 Copy to Clipboard
              </button>
              <button className="btn-close-draft" onClick={() => setShowEmailDraft(false)}>
                Close
              </button>
            </div>

            <div className="email-draft-instructions">
              <p>
                ✅ <strong>How to use:</strong> Click "Copy to Clipboard" above, then open your email client (Gmail, Outlook, etc.),
                paste the draft, customize as needed, and send to {selectedSupplier.name}.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
