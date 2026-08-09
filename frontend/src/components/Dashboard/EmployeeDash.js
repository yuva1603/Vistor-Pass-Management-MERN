import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeeAPI } from '../../services/api';
import '../../styles/Dashboard.css';

const EmployeeDash = () => {
  const [stats, setStats] = useState(null);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Remarks modal state
  const [selectedReq, setSelectedReq] = useState(null);
  const [actionType, setActionType] = useState(''); // 'approve' or 'reject'
  const [remarks, setRemarks] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, reqsRes] = await Promise.all([
        employeeAPI.getDashboardStats(),
        employeeAPI.getPendingRequests()
      ]);
      setStats(statsRes.data);
      setPendingRequests(reqsRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error loading employee dashboard');
    } finally {
      setLoading(false);
    }
  };

  const openActionModal = (req, type) => {
    setSelectedReq(req);
    setActionType(type);
    setRemarks('');
  };

  const submitAction = async (e) => {
    e.preventDefault();
    if (!selectedReq) return;

    setError('');
    setSuccess('');
    try {
      if (actionType === 'approve') {
        await employeeAPI.approveRequest(selectedReq._id, remarks);
        setSuccess('Visitor request approved successfully!');
      } else {
        await employeeAPI.rejectRequest(selectedReq._id, remarks);
        setSuccess('Visitor request rejected.');
      }
      setSelectedReq(null);
      fetchDashboardData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed');
    }
  };

  if (loading) return <div className="dashboard"><div className="loading-screen">Loading Employee Workspace...</div></div>;

  return (
    <div className="dashboard employee-dashboard">
      <h1>👨‍💼 Employee Visitor Approval Workspace</h1>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      {/* Metrics */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Pending Requests Awaiting Approval</h3>
          <p className="stat-number" style={{ color: stats?.pendingCount >= 3 ? '#ef4444' : '#4f46e5' }}>
            {stats?.pendingCount || 0} / 3 Max
          </p>
        </div>
        <div className="stat-card">
          <h3>Approved Visits Today</h3>
          <p className="stat-number">{stats?.approvedTodayCount || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Total Visit Requests Received</h3>
          <p className="stat-number">{stats?.totalCount || 0}</p>
        </div>
      </div>

      {/* Quick Action Navigation */}
      <div className="quick-actions">
        <h2>Actions</h2>
        <div className="action-buttons">
          <button className="btn btn-primary" onClick={() => navigate('/employee/pending-requests')}>
            ⏳ Review Pending Requests ({pendingRequests.length})
          </button>
        </div>
      </div>

      {/* Pending Requests Table */}
      <div className="section">
        <h2>Visitor Requests Awaiting Your Approval</h2>
        {pendingRequests.length === 0 ? (
          <div className="empty-state">
            <h3>🎉 No pending visitor requests</h3>
            <p>You have reviewed all visitor pass requests assigned to you.</p>
          </div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Visitor Name</th>
                  <th>Company / Email</th>
                  <th>Visit Date</th>
                  <th>Arrival Time</th>
                  <th>Purpose</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingRequests.map(req => (
                  <tr key={req._id}>
                    <td><strong>{req.visitor?.name}</strong></td>
                    <td>{req.visitor?.company || 'N/A'}<br/><small>{req.visitor?.email}</small></td>
                    <td>{new Date(req.visitDate).toLocaleDateString()}</td>
                    <td>{req.expectedArrivalTime}</td>
                    <td>{req.purpose}</td>
                    <td>
                      <button 
                        className="btn btn-sm btn-success" 
                        style={{ marginRight: '6px' }}
                        onClick={() => openActionModal(req, 'approve')}
                      >
                        Approve
                      </button>
                      <button 
                        className="btn btn-sm btn-danger"
                        onClick={() => openActionModal(req, 'reject')}
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Approve/Reject Modal with Remarks */}
      {selectedReq && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{actionType === 'approve' ? '✅ Approve Visitor Request' : '❌ Reject Visitor Request'}</h2>
              <button className="modal-close" onClick={() => setSelectedReq(null)}>&times;</button>
            </div>
            <form onSubmit={submitAction}>
              <p><strong>Visitor:</strong> {selectedReq.visitor?.name}</p>
              <p><strong>Purpose:</strong> {selectedReq.purpose}</p>

              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label>Remarks {actionType === 'reject' ? '*' : '(Optional)'}</label>
                <textarea
                  rows="3"
                  value={remarks}
                  onChange={e => setRemarks(e.target.value)}
                  placeholder={actionType === 'approve' ? 'e.g. Please bring ID proof to Conference Room B' : 'e.g. Out of office on requested date'}
                  required={actionType === 'reject'}
                ></textarea>
              </div>

              <div className="action-buttons">
                <button type="submit" className={actionType === 'approve' ? 'btn btn-success' : 'btn btn-danger'}>
                  Confirm {actionType === 'approve' ? 'Approval' : 'Rejection'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setSelectedReq(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default EmployeeDash;
