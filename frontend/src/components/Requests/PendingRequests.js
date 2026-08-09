import React, { useState, useEffect } from 'react';
import { employeeAPI } from '../../services/api';
import '../../styles/Dashboard.css';

const PendingRequests = () => {
  const [requests, setRequests] = useState([]);
  const [allRequests, setAllRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Remarks modal
  const [selectedReq, setSelectedReq] = useState(null);
  const [actionType, setActionType] = useState('');
  const [remarks, setRemarks] = useState('');

  const [tab, setTab] = useState('pending'); // 'pending' or 'history'

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    setError('');
    try {
      const [pendingRes, allRes] = await Promise.all([
        employeeAPI.getPendingRequests(),
        employeeAPI.getAllRequests()
      ]);
      setRequests(pendingRes.data);
      setAllRequests(allRes.data);
    } catch (err) {
      setError('Failed to fetch requests');
    } finally {
      setLoading(false);
    }
  };

  const openActionModal = (req, type) => {
    setSelectedReq(req);
    setActionType(type);
    setRemarks('');
  };

  const handleSubmitAction = async (e) => {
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
      fetchRequests();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed');
    }
  };

  return (
    <div className="dashboard">
      <h1>⏳ Employee Visitor Requests</h1>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      <div className="tabs">
        <button 
          className={`tab-btn ${tab === 'pending' ? 'active' : ''}`}
          onClick={() => setTab('pending')}
        >
          Pending Requests ({requests.length})
        </button>
        <button 
          className={`tab-btn ${tab === 'history' ? 'active' : ''}`}
          onClick={() => setTab('history')}
        >
          All Request History ({allRequests.length})
        </button>
      </div>

      {tab === 'pending' ? (
        <div className="section">
          <h2>Pending Approval</h2>
          {loading ? (
            <p>Loading requests...</p>
          ) : requests.length === 0 ? (
            <div className="empty-state">
              <h3>No pending requests awaiting approval</h3>
              <p>When reception registers visitors for you, they will appear here.</p>
            </div>
          ) : (
            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Visitor Name</th>
                    <th>Email / Phone</th>
                    <th>Company</th>
                    <th>Visit Date</th>
                    <th>Expected Arrival</th>
                    <th>Purpose</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map(req => (
                    <tr key={req._id}>
                      <td><strong>{req.visitor?.name}</strong></td>
                      <td>{req.visitor?.email}<br/><small>{req.visitor?.phone}</small></td>
                      <td>{req.visitor?.company || 'Personal'}</td>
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
      ) : (
        <div className="section">
          <h2>All Request History</h2>
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Visitor Name</th>
                  <th>Visit Date</th>
                  <th>Purpose</th>
                  <th>Status</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {allRequests.map(req => (
                  <tr key={req._id}>
                    <td><strong>{req.visitor?.name}</strong></td>
                    <td>{new Date(req.visitDate).toLocaleDateString()}</td>
                    <td>{req.purpose}</td>
                    <td><span className={`badge badge-${req.status.toLowerCase()}`}>{req.status}</span></td>
                    <td>{req.remarks || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Action Modal */}
      {selectedReq && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{actionType === 'approve' ? '✅ Confirm Approval' : '❌ Confirm Rejection'}</h2>
              <button className="modal-close" onClick={() => setSelectedReq(null)}>&times;</button>
            </div>
            <form onSubmit={handleSubmitAction}>
              <p style={{ marginBottom: '10px' }}><strong>Visitor:</strong> {selectedReq.visitor?.name}</p>
              <p style={{ marginBottom: '10px' }}><strong>Purpose:</strong> {selectedReq.purpose}</p>

              <div className="form-group">
                <label>Add Remarks {actionType === 'reject' ? '*' : '(Optional)'}</label>
                <textarea
                  rows="3"
                  value={remarks}
                  onChange={e => setRemarks(e.target.value)}
                  placeholder={actionType === 'approve' ? 'e.g. Approved. Please meet at Desk 4.' : 'e.g. Not available at this time.'}
                  required={actionType === 'reject'}
                ></textarea>
              </div>

              <div className="action-buttons">
                <button type="submit" className={actionType === 'approve' ? 'btn btn-success' : 'btn btn-danger'}>
                  Confirm {actionType === 'approve' ? 'Approve' : 'Reject'}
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

export default PendingRequests;
