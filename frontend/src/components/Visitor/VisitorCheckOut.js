import React, { useState, useEffect } from 'react';
import { receptionistAPI } from '../../services/api';
import '../../styles/Dashboard.css';

const VisitorCheckOut = () => {
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchCheckedInVisitors();
  }, []);

  const fetchCheckedInVisitors = async () => {
    setLoading(true);
    try {
      const res = await receptionistAPI.getPendingToday();
      // Filter only checked-in visitors currently inside
      const checkedIn = res.data.filter(v => v.status === 'CheckedIn');
      setVisitors(checkedIn);
    } catch (err) {
      setError('Failed to load checked-in visitors');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async (visitorRequestId) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await receptionistAPI.checkOutVisitor(visitorRequestId);
      setSuccess('Visitor checked out successfully!');
      fetchCheckedInVisitors();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Check-out failed');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="dashboard">
      <h1>❌ Visitor Check-Out Desk</h1>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      <div className="section">
        <h2>Visitors Currently Inside Premises</h2>

        {loading ? (
          <p>Loading active visitors...</p>
        ) : visitors.length === 0 ? (
          <div className="empty-state">
            <h3>No visitors currently checked in</h3>
            <p>All visitors have checked out of the premises.</p>
          </div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Visitor Name</th>
                  <th>Host Employee</th>
                  <th>Check-In Time</th>
                  <th>Duration Inside</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {visitors.map(v => {
                  const checkInDate = new Date(v.checkInTime);
                  const durationMinutes = Math.max(0, Math.floor((new Date() - checkInDate) / 60000));

                  return (
                    <tr key={v._id}>
                      <td>
                        <strong>{v.visitor?.name}</strong><br/>
                        <small>{v.visitor?.company || 'Personal'}</small>
                      </td>
                      <td>{v.employeeToVisit?.name || 'N/A'}</td>
                      <td>{formatTime(v.checkInTime)}</td>
                      <td><strong>{durationMinutes}</strong> mins</td>
                      <td>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleCheckOut(v._id)}
                          disabled={loading}
                        >
                          Check-Out
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default VisitorCheckOut;
