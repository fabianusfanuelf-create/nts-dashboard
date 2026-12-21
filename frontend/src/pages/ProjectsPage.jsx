import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/ProjectsPage.css';

const ProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    status: 'planning',
    priority: 'medium'
  });

  useEffect(() => {
    fetchProjects();
  }, [filterStatus]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const params = filterStatus !== 'all' ? { status: filterStatus } : {};
      const response = await axios.get('/api/projects', {
        params,
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setProjects(response.data.projects || generateMockProjects());
    } catch (error) {
      console.error('Error fetching projects:', error);
      setProjects(generateMockProjects());
    } finally {
      setLoading(false);
    }
  };

  const generateMockProjects = () => [
    {
      id: 1,
      name: 'Website Redesign',
      description: 'Complete redesign of company website',
      status: 'active',
      priority: 'high',
      progress_percentage: 65,
      start_date: '2026-01-15',
      end_date: '2026-04-30',
      budget: 50000
    },
    {
      id: 2,
      name: 'Mobile App Development',
      description: 'iOS and Android app for customer engagement',
      status: 'planning',
      priority: 'high',
      progress_percentage: 15,
      start_date: '2026-02-01',
      end_date: '2026-08-31',
      budget: 150000
    },
    {
      id: 3,
      name: 'Database Migration',
      description: 'Migrate legacy systems to cloud infrastructure',
      status: 'active',
      priority: 'medium',
      progress_percentage: 45,
      start_date: '2025-12-01',
      end_date: '2026-05-31',
      budget: 75000
    },
    {
      id: 4,
      name: 'Security Audit',
      description: 'Comprehensive security assessment and remediation',
      status: 'completed',
      priority: 'high',
      progress_percentage: 100,
      start_date: '2025-11-01',
      end_date: '2026-01-15',
      budget: 35000
    }
  ];

  const handleAddProject = async () => {
    if (!newProject.name) {
      alert('Project name is required');
      return;
    }

    try {
      await axios.post('/api/projects', newProject, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setNewProject({ name: '', description: '', status: 'planning', priority: 'medium' });
      setShowForm(false);
      fetchProjects();
    } catch (error) {
      console.error('Error adding project:', error);
      alert('Failed to add project');
    }
  };

  if (loading) {
    return <div className="projects-page loading">Loading projects...</div>;
  }

  return (
    <div className="projects-page">
      <div className="projects-header">
        <h1>Projects</h1>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ New Project'}
        </button>
      </div>

      {showForm && (
        <div className="project-form">
          <input
            type="text"
            placeholder="Project Name"
            value={newProject.name}
            onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
          />
          <textarea
            placeholder="Description"
            value={newProject.description}
            onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
          />
          <select
            value={newProject.status}
            onChange={(e) => setNewProject({ ...newProject, status: e.target.value })}
          >
            <option value="planning">Planning</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="completed">Completed</option>
          </select>
          <select
            value={newProject.priority}
            onChange={(e) => setNewProject({ ...newProject, priority: e.target.value })}
          >
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>
          <button className="btn-submit" onClick={handleAddProject}>Save Project</button>
        </div>
      )}

      <div className="projects-filter">
        <button
          className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
          onClick={() => setFilterStatus('all')}
        >
          All
        </button>
        <button
          className={`filter-btn ${filterStatus === 'planning' ? 'active' : ''}`}
          onClick={() => setFilterStatus('planning')}
        >
          Planning
        </button>
        <button
          className={`filter-btn ${filterStatus === 'active' ? 'active' : ''}`}
          onClick={() => setFilterStatus('active')}
        >
          Active
        </button>
        <button
          className={`filter-btn ${filterStatus === 'completed' ? 'active' : ''}`}
          onClick={() => setFilterStatus('completed')}
        >
          Completed
        </button>
      </div>

      <div className="projects-grid">
        {projects.map((project) => (
          <div key={project.id} className={`project-card status-${project.status}`}>
            <div className="project-header">
              <h3>{project.name}</h3>
              <span className={`status-badge status-${project.status}`}>{project.status}</span>
            </div>
            <p className="project-description">{project.description}</p>
            <div className="project-meta">
              <div className="meta-item">
                <span className="label">Priority</span>
                <span className={`priority-${project.priority}`}>{project.priority}</span>
              </div>
              <div className="meta-item">
                <span className="label">Budget</span>
                <span>${project.budget?.toLocaleString() || 'N/A'}</span>
              </div>
            </div>
            <div className="project-progress">
              <div className="progress-label">Progress: {project.progress_percentage}%</div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${project.progress_percentage}%` }}
                />
              </div>
            </div>
            <div className="project-dates">
              {project.start_date && <span>Start: {new Date(project.start_date).toLocaleDateString()}</span>}
              {project.end_date && <span>End: {new Date(project.end_date).toLocaleDateString()}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProjectsPage;
