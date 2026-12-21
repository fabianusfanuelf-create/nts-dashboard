import React from 'react';
import { Link } from 'react-router-dom';
import './Sidebar.css';

function Sidebar({ activeTab, setActiveTab }) {
  const menuItems = [
    { id: 'dashboard', label: 'My Dashboard', icon: '🏠', path: '/dashboard' },
    { id: 'check-in', label: '🕐 Daily Check-In', icon: '📸', path: '/check-in' },
    { id: 'email', label: 'Email Management', icon: '📧', path: '/email' },
    { id: 'tenders', label: 'Tender Management', icon: '📋', path: '/tenders' },
    { id: 'invoices', label: 'Invoicing & Quotes', icon: '💰', path: '/invoices' },
    { id: 'whatsapp', label: 'WhatsApp Messages', icon: '💬', path: '/whatsapp' },
    { id: 'performance', label: 'Performance Metrics', icon: '📈', path: '/performance' },
    { id: 'admin', label: 'Admin Dashboard', icon: '⚙️', path: '/admin' },
    { id: 'sync', label: 'Email Sync Monitor', icon: '⟳', path: '/sync-monitor' },
    { id: 'users', label: 'User Management', icon: '👥', path: '/users' },
    { id: 'settings', label: 'Settings', icon: '⚙️', path: '/settings' },
    { id: 'bookkeeping', label: 'Bookkeeping & Accounting', icon: '💼', path: '/bookkeeping' },
    { id: 'compliance', label: 'Document Compliance', icon: '📋', path: '/compliance' },
    { id: 'location', label: 'Location Tracking', icon: '🗺️', path: '/location-tracking' },
    // Phase 3 Operational Features
    { id: 'projects', label: 'Projects', icon: '📁', path: '/projects' },
    { id: 'clients', label: 'Clients & Suppliers', icon: '🏢', path: '/clients' },
    { id: 'bids', label: 'Tenders & Bids', icon: '📢', path: '/bids' },
    { id: 'finance', label: 'Finance Book', icon: '📊', path: '/finance' },
    { id: 'people', label: 'People', icon: '👨‍💼', path: '/people' },
    { id: 'documents', label: 'Documents', icon: '📄', path: '/documents' },
  ];

  return (
    <aside className="sidebar">
      <nav className="nav-menu">
        {menuItems.map((item) => (
          <Link
            key={item.id}
            to={item.path}
            className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => setActiveTab(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </Link>
        ))}
      </nav>
      <div className="sidebar-footer">
        <p className="version">v1.0.0</p>
      </div>
    </aside>
  );
}

export default Sidebar;
