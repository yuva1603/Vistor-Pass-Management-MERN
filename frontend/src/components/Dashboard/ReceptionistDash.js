import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { receptionistAPI } from '../../services/api';
import '../../styles/Dashboard.css';

const ReceptionistDash = () => {
  const [stats, setStats] = useState(null);
  const [todayVisitors, setTodayVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, pendingRes] = await Promise.all([
        receptionistAPI.getDashboard(),
        receptionistAPI.getPendingToday()
      ]);
      setStats(statsRes.data);
      setTodayVisitors(pendingRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error loading receptionist dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async (visitorRequestId) => {
    try {
      await receptionistAPI.checkInVisitor(visitorRequestId);
      setSuccess('Visitor checked in successfully!');
      fetchDashboardData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Check-in failed');
    }
  };

  if (loading) return <div className="dashboard"><div className="loading-screen">Loading Front Desk Portal...</div></div>;

  return (
    <div className="dashboard receptionist-dashboard">
      <h1>🛎️ Receptionist Front Desk</h1>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      {/* Metrics */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Visitors Today</h3>
          <p className="stat-number">{stats?.todayVisitors || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Visitors Currently Inside</h3>
          <p className="stat-number">{stats?.currentlyInside || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Approved Ready for Check-In</h3>
          <p className="stat-number">{stats?.approvedPendingCheckIn || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Pending Employee Approval</h3>
          <p className="stat-number">{stats?.pendingApprovals || 0}</p>
        </div>
      </div>

      {/* Quick Action Navigation */}
      <div className="quick-actions">
        <h2>Front Desk Actions</h2>
        <div className="action-buttons">
          <button className="btn btn-primary" onClick={() => navigate('/receptionist/register-visitor')}>➕ Register New Visitor</button>
          <button className="btn btn-primary" onClick={() => navigate('/receptionist/check-in')}>✅ Check-In Visitor</button>
          <button className="btn btn-danger" onClick={() => navigate('/receptionist/check-out')}>❌ Check-Out Visitor</button>
          <button className="btn btn-secondary" onClick={() => navigate('/receptionist/visitor-history')}>📜 Visitor History</button>
          <button className="btn btn-secondary" onClick={() => navigate('/reports')}>📈 Visitor Reports</button>
          <button className="btn btn-secondary" onClick={() => navigate('/search')}>🔍 Search Records</button>
        </div>
      </div>

      {/* Today's Visitor Log Overview */}
      <div className="section">
        <h2>Today's Visitor Pass Requests ({todayVisitors.length})</h2>
        {todayVisitors.length === 0 ? (
          <div className="empty-state">
            <h3>No visitor requests registered for today yet</h3>
            <p>Click "Register New Visitor" to create a visit pass.</p>
          </div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Visitor Name</th>
                  <th>Employee to Visit</th>
                  <th>Expected Arrival</th>
                  <th>Purpose</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {todayVisitors.map(v => (
                  <tr key={v._id}>
                    <td>
                      <strong>{v.visitor?.name}</strong><br/>
                      <small>{v.visitor?.phone} | {v.visitor?.company || 'Personal'}</small>
                    </td>
                    <td>{v.employeeToVisit?.name || 'N/A'}</td>
                    <td>{v.expectedArrivalTime}</td>
                    <td>{v.purpose}</td>
                    <td><span className={`badge badge-${v.status.toLowerCase()}`}>{v.status}</span></td>
                    <td>
                      {v.status === 'Approved' ? (
                        <button className="btn btn-sm btn-primary" onClick={() => handleCheckIn(v._id)}>Check-In</button>
                      ) : v.status === 'CheckedIn' ? (
                        <span style={{ color: '#059669', fontWeight: 600 }}>🟢 Inside</span>
                      ) : (
                        <span style={{ color: '#64748b' }}>Awaiting Approval</span>
                      )}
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

export default ReceptionistDash;
