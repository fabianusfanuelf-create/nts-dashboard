import React, { useState } from 'react';
import '../styles/UserManagementPage.css';

export default function UserManagementPage() {
  const [users, setUsers] = useState([
    {
      id: 1,
      name: 'John Kazembe',
      email: 'john@nts.com',
      role: 'employee',
      department: 'Sales',
      status: 'active',
      lastLogin: '2026-10-29 09:30'
    },
    {
      id: 2,
      name: 'Amara Johnson',
      email: 'amara@nts.com',
      role: 'manager',
      department: 'Operations',
      status: 'active',
      lastLogin: '2026-10-28 15:45'
    },
    {
      id: 3,
      name: 'Thabiso Dlamini',
      email: 'thabiso@nts.com',
      role: 'employee',
      department: 'Finance',
      status: 'active',
      lastLogin: '2026-10-25 10:20'
    },
    {
      id: 4,
      name: 'Leah Brown',
      email: 'leah@nts.com',
      role: 'employee',
      department: 'HR',
      status: 'inactive',
      lastLogin: '2026-09-15 14:10'
    },
    {
      id: 5,
      name: 'David Julius',
      email: 'david@nts.com',
      role: 'admin',
      department: 'IT',
      status: 'active',
      lastLogin: '2026-10-29 08:00'
    },
    {
      id: 6,
      name: 'Admin User',
      email: 'admin@nts.com',
      role: 'admin',
      department: 'Administration',
      status: 'active',
      lastLogin: '2026-10-29 07:00'
    }
  ]);

  const [showForm, setShowForm] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', role: 'employee', department: '' });

  const handleAddUser = () => {
    setSelectedUser(null);
    setFormData({ name: '', email: '', role: 'employee', department: '' });
    setShowForm(true);
  };

  const handleEditUser = (user) => {
    setSelectedUser(user);
    setFormData(user);
    setShowForm(true);
  };

  const handleSaveUser = () => {
    if (!formData.name || !formData.email) {
      alert('Please fill in all fields');
      return;
    }

    if (selectedUser) {
      setUsers(users.map(u => u.id === selectedUser.id ? { ...u, ...formData } : u));
      alert('User updated successfully!');
    } else {
      const newUser = { ...formData, id: Math.max(...users.map(u => u.id)) + 1, status: 'active', lastLogin: 'Never' };
      setUsers([...users, newUser]);
      alert('User created successfully!');
    }
    setShowForm(false);
  };

  const handleDeleteUser = (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      setUsers(users.filter(u => u.id !== userId));
      alert('User deleted successfully!');
    }
  };

  const handleToggleStatus = (userId) => {
    setUsers(users.map(u =>
      u.id === userId ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' } : u
    ));
  };

  return (
    <div className="user-management-page">
      <div className="page-header">
        <div>
          <h1>User Management</h1>
          <p>Manage team members and their access permissions</p>
        </div>
        <button className="btn btn-primary" onClick={handleAddUser}>
          + Add User
        </button>
      </div>

      {showForm && (
        <div className="user-form-container">
          <div className="user-form">
            <h2>{selectedUser ? 'Edit User' : 'New User'}</h2>

            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter full name"
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="Enter email address"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                >
                  <option value="employee">Employee</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="form-group">
                <label>Department</label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                >
                  <option value="">Select department</option>
                  <option value="Sales">Sales</option>
                  <option value="Operations">Operations</option>
                  <option value="Finance">Finance</option>
                  <option value="HR">HR</option>
                  <option value="IT">IT</option>
                  <option value="Administration">Administration</option>
                </select>
              </div>
            </div>

            <div className="form-actions">
              <button className="btn btn-secondary" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleSaveUser}>
                Save User
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Department</th>
              <th>Status</th>
              <th>Last Login</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id} className={`user-row ${user.status}`}>
                <td className="name-cell">
                  <div className="user-info">
                    <div className="user-avatar">{user.name.charAt(0)}</div>
                    <div>
                      <div className="user-name">{user.name}</div>
                    </div>
                  </div>
                </td>
                <td>{user.email}</td>
                <td>
                  <span className={`role-badge role-${user.role}`}>
                    {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                  </span>
                </td>
                <td>{user.department}</td>
                <td>
                  <button
                    className={`status-toggle ${user.status}`}
                    onClick={() => handleToggleStatus(user.id)}
                    title={`Click to ${user.status === 'active' ? 'deactivate' : 'activate'}`}
                  >
                    {user.status === 'active' ? '✓ Active' : '○ Inactive'}
                  </button>
                </td>
                <td className="text-muted">{user.lastLogin}</td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="action-btn edit"
                      onClick={() => handleEditUser(user)}
                      title="Edit"
                    >
                      ✎
                    </button>
                    <button
                      className="action-btn delete"
                      onClick={() => handleDeleteUser(user.id)}
                      title="Delete"
                    >
                      🗑
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="users-stats">
        <div className="stat-card">
          <div className="stat-value">{users.filter(u => u.status === 'active').length}</div>
          <div className="stat-label">Active Users</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{users.filter(u => u.role === 'admin').length}</div>
          <div className="stat-label">Admins</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{users.filter(u => u.role === 'manager').length}</div>
          <div className="stat-label">Managers</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{users.length}</div>
          <div className="stat-label">Total Users</div>
        </div>
      </div>
    </div>
  );
}
