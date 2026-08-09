import React, { useState, useEffect } from 'react';
import { receptionistAPI } from '../../services/api';
import '../../styles/Dashboard.css';

const VisitorCheckIn = () => {
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchApprovedVisitors();
  }, []);

  const fetchApprovedVisitors = async () => {
    setLoading(true);
    try {
      const res = await receptionistAPI.getPendingToday();
      // Filter only Approved visitors awaiting check-in
      const approved = res.data.filter(v => v.status === 'Approved');
      setVisitors(approved);
    } catch (err) {
      setError('Failed to load approved visitors');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async (visitorRequestId) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await receptionistAPI.checkInVisitor(visitorRequestId);
      setSuccess('Visitor checked in successfully!');
      fetchApprovedVisitors();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Check-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <h1>✅ Visitor Check-In Desk</h1>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      <div className="section">
        <h2>Approved Visitors Ready for Check-In Today</h2>

        {loading ? (
          <p>Loading approved visitors...</p>
        ) : visitors.length === 0 ? (
          <div className="empty-state">
            <h3>No approved visitors awaiting check-in today</h3>
            <p>Once employees approve pending visitor requests, they will appear here for check-in.</p>
          </div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Visitor Name</th>
                  <th>Contact Info</th>
                  <th>Host Employee</th>
                  <th>Expected Arrival</th>
                  <th>Purpose</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {visitors.map(v => (
                  <tr key={v._id}>
                    <td><strong>{v.visitor?.name}</strong></td>
                    <td>{v.visitor?.phone}<br/><small>{v.visitor?.email}</small></td>
                    <td>{v.employeeToVisit?.name || 'N/A'}</td>
                    <td>{v.expectedArrivalTime}</td>
                    <td>{v.purpose}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => handleCheckIn(v._id)}
                        disabled={loading}
                      >
                        Check-In Visitor
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default VisitorCheckIn;
