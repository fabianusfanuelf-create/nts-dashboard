import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/PeoplePage.css';

const PeoplePage = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDept, setFilterDept] = useState('all');
  const [selectedMember, setSelectedMember] = useState(null);

  useEffect(() => {
    fetchTeamMembers();
  }, [filterDept]);

  const fetchTeamMembers = async () => {
    try {
      setLoading(true);
      setMembers(generateMockMembers());
    } catch (error) {
      console.error('Error fetching team members:', error);
      setMembers(generateMockMembers());
    } finally {
      setLoading(false);
    }
  };

  const generateMockMembers = () => [
    {
      id: 1,
      name: 'Alice Johnson',
      job_title: 'Engineering Manager',
      department: 'Engineering',
      team: 'Backend',
      email: 'alice@company.com',
      phone_internal: 'ext. 2001',
      skills: 'Leadership, Node.js, PostgreSQL',
      bio: 'Leading backend architecture initiatives'
    },
    {
      id: 2,
      name: 'Bob Smith',
      job_title: 'Senior Developer',
      department: 'Engineering',
      team: 'Frontend',
      email: 'bob@company.com',
      phone_internal: 'ext. 2002',
      skills: 'React, TypeScript, CSS',
      bio: 'UI/UX focused developer'
    },
    {
      id: 3,
      name: 'Carol Davis',
      job_title: 'Project Manager',
      department: 'Operations',
      team: 'Project Management',
      email: 'carol@company.com',
      phone_internal: 'ext. 3001',
      skills: 'Agile, Scrum, Risk Management',
      bio: 'Coordinating major initiatives'
    },
    {
      id: 4,
      name: 'David Lee',
      job_title: 'Sales Director',
      department: 'Sales',
      team: 'Enterprise Sales',
      email: 'david@company.com',
      phone_internal: 'ext. 4001',
      skills: 'B2B Sales, Negotiation, CRM',
      bio: 'Managing enterprise accounts'
    },
    {
      id: 5,
      name: 'Emma Wilson',
      job_title: 'HR Specialist',
      department: 'People',
      team: 'Human Resources',
      email: 'emma@company.com',
      phone_internal: 'ext. 5001',
      skills: 'Recruitment, Training, Compliance',
      bio: 'Building and supporting our team'
    }
  ];

  const departments = ['all', ...new Set(members.map(m => m.department))];

  if (loading) {
    return <div className="people-page loading">Loading team members...</div>;
  }

  return (
    <div className="people-page">
      <div className="people-header">
        <h1>People & Team</h1>
        <div className="header-info">
          <span className="member-count">Total Members: {members.length}</span>
          <button className="btn-primary">+ Add Team Member</button>
        </div>
      </div>

      <div className="people-filter">
        {departments.map((dept) => (
          <button
            key={dept}
            className={`filter-btn ${filterDept === dept ? 'active' : ''}`}
            onClick={() => setFilterDept(dept)}
          >
            {dept === 'all' ? 'All' : dept}
          </button>
        ))}
      </div>

      <div className="people-layout">
        <div className="people-grid">
          {members
            .filter((m) => filterDept === 'all' || m.department === filterDept)
            .map((member) => (
              <div
                key={member.id}
                className={`member-card ${selectedMember?.id === member.id ? 'selected' : ''}`}
                onClick={() => setSelectedMember(member)}
              >
                <div className="member-avatar">
                  {member.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="member-info">
                  <h3>{member.name}</h3>
                  <p className="title">{member.job_title}</p>
                  <p className="dept">{member.department}</p>
                </div>
              </div>
            ))}
        </div>

        {selectedMember && (
          <div className="member-detail">
            <div className="detail-header">
              <div className="avatar-large">{selectedMember.name.split(' ').map(n => n[0]).join('')}</div>
              <div>
                <h2>{selectedMember.name}</h2>
                <p className="title">{selectedMember.job_title}</p>
              </div>
            </div>

            <div className="detail-section">
              <h3>Contact Information</h3>
              <div className="detail-row">
                <span className="label">Email:</span>
                <span>{selectedMember.email}</span>
              </div>
              <div className="detail-row">
                <span className="label">Internal Phone:</span>
                <span>{selectedMember.phone_internal}</span>
              </div>
            </div>

            <div className="detail-section">
              <h3>Organization</h3>
              <div className="detail-row">
                <span className="label">Department:</span>
                <span>{selectedMember.department}</span>
              </div>
              <div className="detail-row">
                <span className="label">Team:</span>
                <span>{selectedMember.team}</span>
              </div>
            </div>

            <div className="detail-section">
              <h3>Professional</h3>
              <div className="detail-row">
                <span className="label">Bio:</span>
                <span>{selectedMember.bio}</span>
              </div>
              <div className="detail-row">
                <span className="label">Skills:</span>
                <div className="skills">
                  {selectedMember.skills.split(', ').map((skill, idx) => (
                    <span key={idx} className="skill-badge">{skill}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="actions">
              <button className="btn-primary">Send Message</button>
              <button className="btn-secondary">View Profile</button>
              <button className="btn-secondary">Schedule Meeting</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PeoplePage;
