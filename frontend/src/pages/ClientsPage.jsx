import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/ClientsPage.css';

const ClientsPage = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('client');
  const [selectedClient, setSelectedClient] = useState(null);

  useEffect(() => {
    fetchClients();
  }, [filterType]);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/clients', {
        params: { type: filterType },
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setClients(response.data.clients || generateMockClients());
    } catch (error) {
      console.error('Error fetching clients:', error);
      setClients(generateMockClients());
    } finally {
      setLoading(false);
    }
  };

  const generateMockClients = () => [
    {
      id: 1,
      company_name: 'TechCorp Solutions',
      contact_person: 'John Anderson',
      email: 'john@techcorp.com',
      phone: '+1 (555) 123-4567',
      city: 'San Francisco',
      country: 'USA',
      industry: 'Technology',
      client_type: 'client',
      status: 'active',
      annual_spend: 500000
    },
    {
      id: 2,
      company_name: 'GlobalSupply Inc',
      contact_person: 'Sarah Chen',
      email: 'sarah@globalsupply.com',
      phone: '+1 (555) 234-5678',
      city: 'Shanghai',
      country: 'China',
      industry: 'Manufacturing',
      client_type: 'supplier',
      status: 'active',
      annual_spend: 750000
    },
    {
      id: 3,
      company_name: 'Digital Marketing Pro',
      contact_person: 'Mike Johnson',
      email: 'mike@dmpro.com',
      phone: '+1 (555) 345-6789',
      city: 'New York',
      country: 'USA',
      industry: 'Marketing',
      client_type: 'partner',
      status: 'active',
      annual_spend: 250000
    }
  ];

  if (loading) {
    return <div className="clients-page loading">Loading clients...</div>;
  }

  return (
    <div className="clients-page">
      <div className="clients-header">
        <h1>Clients & Suppliers</h1>
        <button className="btn-primary">+ Add New</button>
      </div>

      <div className="clients-filter">
        {['client', 'supplier', 'partner'].map((type) => (
          <button
            key={type}
            className={`filter-btn ${filterType === type ? 'active' : ''}`}
            onClick={() => setFilterType(type)}
          >
            {type.charAt(0).toUpperCase() + type.slice(1)}s
          </button>
        ))}
      </div>

      <div className="clients-layout">
        <div className="clients-list">
          {clients.map((client) => (
            <div
              key={client.id}
              className={`client-card ${selectedClient?.id === client.id ? 'selected' : ''}`}
              onClick={() => setSelectedClient(client)}
            >
              <div className="client-name">{client.company_name}</div>
              <div className="client-contact">{client.contact_person}</div>
              <div className="client-type">{client.client_type}</div>
              <div className="client-status">{client.status}</div>
            </div>
          ))}
        </div>

        {selectedClient && (
          <div className="client-detail">
            <h2>{selectedClient.company_name}</h2>
            <div className="detail-section">
              <h3>Contact Information</h3>
              <div className="detail-row">
                <span className="label">Contact Person:</span>
                <span>{selectedClient.contact_person}</span>
              </div>
              <div className="detail-row">
                <span className="label">Email:</span>
                <span>{selectedClient.email}</span>
              </div>
              <div className="detail-row">
                <span className="label">Phone:</span>
                <span>{selectedClient.phone}</span>
              </div>
            </div>

            <div className="detail-section">
              <h3>Company Details</h3>
              <div className="detail-row">
                <span className="label">Industry:</span>
                <span>{selectedClient.industry}</span>
              </div>
              <div className="detail-row">
                <span className="label">Location:</span>
                <span>{selectedClient.city}, {selectedClient.country}</span>
              </div>
              <div className="detail-row">
                <span className="label">Type:</span>
                <span className="badge">{selectedClient.client_type}</span>
              </div>
              <div className="detail-row">
                <span className="label">Status:</span>
                <span className={`status-${selectedClient.status}`}>{selectedClient.status}</span>
              </div>
            </div>

            <div className="detail-section">
              <h3>Financial</h3>
              <div className="detail-row">
                <span className="label">Annual Spend:</span>
                <span>${selectedClient.annual_spend?.toLocaleString() || 'N/A'}</span>
              </div>
            </div>

            <div className="actions">
              <button className="btn-primary">Edit</button>
              <button className="btn-secondary">View Projects</button>
              <button className="btn-secondary">View Invoices</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientsPage;
