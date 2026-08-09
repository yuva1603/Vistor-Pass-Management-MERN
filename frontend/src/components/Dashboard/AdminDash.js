import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import '../../styles/Dashboard.css';

const AdminDash = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modals state
  const [showUserModal, setShowUserModal] = useState(false);
  const [showEmpModal, setShowEmpModal] = useState(false);
  const [showActivityModal, setShowActivityModal] = useState(false);

  // User form state
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Employee',
    department: '',
    designation: '',
    phone: ''
  });

  // Employee form state
  const [empForm, setEmpForm] = useState({
    name: '',
    email: '',
    department: 'General',
    designation: 'Staff',
    phone: ''
  });

  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [dashRes, usersRes, empRes] = await Promise.all([
        adminAPI.getDashboard(),
        adminAPI.getUsers(),
        adminAPI.getEmployees()
      ]);
      setStats(dashRes.data);
      setUsers(usersRes.data);
      setEmployees(empRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error loading administrator dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await adminAPI.createUser(userForm);
      setSuccess('User account created successfully!');
      setShowUserModal(false);
      setUserForm({ name: '', email: '', password: '', role: 'Employee', department: '', designation: '', phone: '' });
      fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create user');
    }
  };

  const handleCreateEmployee = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await adminAPI.createEmployee(empForm);
      setSuccess('Employee record created successfully!');
      setShowEmpModal(false);
      setEmpForm({ name: '', email: '', department: 'General', designation: 'Staff', phone: '' });
      fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create employee');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await adminAPI.deleteUser(userId);
      setSuccess('User deleted successfully');
      fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleViewActivityLogs = async () => {
    try {
      const res = await adminAPI.getActivityHistory();
      setActivityLogs(res.data);
      setShowActivityModal(true);
    } catch (err) {
      setError('Failed to fetch activity history');
    }
  };

  if (loading) return <div className="dashboard"><div className="loading-screen">Loading Admin Portal...</div></div>;

  return (
    <div className="dashboard admin-dashboard">
      <h1>📊 Administrator Portal</h1>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      {/* Metrics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Today's Visitors</h3>
          <p className="stat-number">{stats?.todayVisitors || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Currently Inside</h3>
          <p className="stat-number">{stats?.currentlyInside || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Pending Requests</h3>
          <p className="stat-number">{stats?.pendingRequests || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Total Employees</h3>
          <p className="stat-number">{stats?.totalEmployees || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Scheduled Visitors</h3>
          <p className="stat-number">{stats?.scheduledVisitors || 0}</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-buttons">
          <button className="btn btn-primary" onClick={() => setShowUserModal(true)}>➕ Create User Account</button>
          <button className="btn btn-primary" onClick={() => setShowEmpModal(true)}>👔 Add Employee Record</button>
          <button className="btn btn-secondary" onClick={() => navigate('/reports')}>📈 View Reports</button>
          <button className="btn btn-secondary" onClick={handleViewActivityLogs}>📜 View Activity History</button>
        </div>
      </div>

      {/* User Accounts Management */}
      <div className="section">
        <h2>Active User Accounts ({users.length})</h2>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id}>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.email}</td>
                  <td><span className={`badge badge-${u.role.toLowerCase()}`}>{u.role}</span></td>
                  <td>{u.isActive ? '🟢 Active' : '🔴 Inactive'}</td>
                  <td>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDeleteUser(u._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Employees Directory */}
      <div className="section">
        <h2>Registered Employees Directory ({employees.length})</h2>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Phone</th>
              </tr>
            </thead>
            <tbody>
              {employees.map(emp => (
                <tr key={emp._id}>
                  <td><strong>{emp.name}</strong></td>
                  <td>{emp.email}</td>
                  <td>{emp.department}</td>
                  <td>{emp.designation}</td>
                  <td>{emp.phone || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      {showUserModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>➕ Create User Account</h2>
              <button className="modal-close" onClick={() => setShowUserModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleCreateUser}>
              <div className="form-group">
                <label>Full Name *</label>
                <input type="text" required value={userForm.name} onChange={e => setUserForm({ ...userForm, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Email Address *</label>
                <input type="email" required value={userForm.email} onChange={e => setUserForm({ ...userForm, email: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Password *</label>
                <input type="password" required value={userForm.password} onChange={e => setUserForm({ ...userForm, password: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Role *</label>
                <select value={userForm.role} onChange={e => setUserForm({ ...userForm, role: e.target.value })}>
                  <option value="Admin">Admin</option>
                  <option value="Receptionist">Receptionist</option>
                  <option value="Employee">Employee</option>
                </select>
              </div>
              {userForm.role === 'Employee' && (
                <>
                  <div className="form-group">
                    <label>Department</label>
                    <input type="text" value={userForm.department} onChange={e => setUserForm({ ...userForm, department: e.target.value })} placeholder="Engineering, HR, etc." />
                  </div>
                  <div className="form-group">
                    <label>Designation</label>
                    <input type="text" value={userForm.designation} onChange={e => setUserForm({ ...userForm, designation: e.target.value })} placeholder="Manager, Developer, etc." />
                  </div>
                </>
              )}
              <button type="submit" className="btn btn-primary">Create User</button>
            </form>
          </div>
        </div>
      )}

      {/* Create Employee Modal */}
      {showEmpModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>👔 Add Employee Record</h2>
              <button className="modal-close" onClick={() => setShowEmpModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleCreateEmployee}>
              <div className="form-group">
                <label>Full Name *</label>
                <input type="text" required value={empForm.name} onChange={e => setEmpForm({ ...empForm, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Email Address *</label>
                <input type="email" required value={empForm.email} onChange={e => setEmpForm({ ...empForm, email: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Department</label>
                <input type="text" value={empForm.department} onChange={e => setEmpForm({ ...empForm, department: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Designation</label>
                <input type="text" value={empForm.designation} onChange={e => setEmpForm({ ...empForm, designation: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input type="tel" value={empForm.phone} onChange={e => setEmpForm({ ...empForm, phone: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary">Save Employee</button>
            </form>
          </div>
        </div>
      )}

      {/* Activity History Modal */}
      {showActivityModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: '800px' }}>
            <div className="modal-header">
              <h2>📜 Activity History Log</h2>
              <button className="modal-close" onClick={() => setShowActivityModal(false)}>&times;</button>
            </div>
            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Action</th>
                    <th>Performed By</th>
                    <th>Visitor</th>
                    <th>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {activityLogs.length === 0 ? (
                    <tr><td colSpan="5">No activity logs recorded yet.</td></tr>
                  ) : (
                    activityLogs.map(log => (
                      <tr key={log._id}>
                        <td>{new Date(log.timestamp).toLocaleString()}</td>
                        <td><span className={`badge badge-${log.action.toLowerCase()}`}>{log.action}</span></td>
                        <td>{log.performedBy?.name || 'System'} ({log.performedBy?.role})</td>
                        <td>{log.visitorRequest?.visitor?.name || 'N/A'}</td>
                        <td>{log.remarks || '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDash;
