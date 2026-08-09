import React, { useState, useEffect } from 'react';
import { reportsAPI } from '../../services/api';
import '../../styles/Dashboard.css';

const VisitorReports = () => {
  const [activeTab, setActiveTab] = useState('today'); // 'today', 'week', 'custom'
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    if (activeTab === 'today') fetchTodayReport();
    else if (activeTab === 'week') fetchWeekReport();
  }, [activeTab]);

  const fetchTodayReport = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await reportsAPI.getTodayReport();
      setReportData(res.data);
    } catch (err) {
      setError('Failed to load today report');
    } finally {
      setLoading(false);
    }
  };

  const fetchWeekReport = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await reportsAPI.getThisWeekReport();
      setReportData(res.data);
    } catch (err) {
      setError('Failed to load weekly report');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomRange = async (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      setError('Please select both start date and end date');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await reportsAPI.getCustomRangeReport(startDate, endDate);
      setReportData(res.data);
    } catch (err) {
      setError('Failed to load custom report');
    } finally {
      setLoading(false);
    }
  };

  const stats = reportData?.stats || {};

  return (
    <div className="dashboard">
      <h1>📈 Visitor Summary Reports</h1>

      {error && <div className="error">{error}</div>}

      {/* Tabs */}
      <div className="tabs">
        <button 
          className={`tab-btn ${activeTab === 'today' ? 'active' : ''}`}
          onClick={() => setActiveTab('today')}
        >
          Today's Summary
        </button>
        <button 
          className={`tab-btn ${activeTab === 'week' ? 'active' : ''}`}
          onClick={() => setActiveTab('week')}
        >
          This Week's Summary
        </button>
        <button 
          className={`tab-btn ${activeTab === 'custom' ? 'active' : ''}`}
          onClick={() => setActiveTab('custom')}
        >
          Custom Date Range
        </button>
      </div>

      {activeTab === 'custom' && (
        <div className="section">
          <h2>Select Custom Date Range</h2>
          <form onSubmit={handleCustomRange}>
            <div className="form-row">
              <div className="form-group">
                <label>Start Date *</label>
                <input type="date" required value={startDate} onChange={e => setStartDate(e.target.value)} />
              </div>
              <div className="form-group">
                <label>End Date *</label>
                <input type="date" required value={endDate} onChange={e => setEndDate(e.target.value)} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">Generate Custom Report</button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="loading-screen">Generating Report...</div>
      ) : reportData && (
        <>
          {/* Statistical Breakdown Grid */}
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Total Visitor Requests</h3>
              <p className="stat-number">{stats.total || 0}</p>
            </div>
            <div className="stat-card" style={{ borderLeftColor: '#10b981' }}>
              <h3>Approved Visits</h3>
              <p className="stat-number" style={{ color: '#10b981' }}>{stats.approved || 0}</p>
            </div>
            <div className="stat-card" style={{ borderLeftColor: '#0284c7' }}>
              <h3>Checked-In Visits</h3>
              <p className="stat-number" style={{ color: '#0284c7' }}>{stats.checkedIn || 0}</p>
            </div>
            <div className="stat-card" style={{ borderLeftColor: '#64748b' }}>
              <h3>Checked-Out Visits</h3>
              <p className="stat-number" style={{ color: '#64748b' }}>{stats.checkedOut || 0}</p>
            </div>
            <div className="stat-card" style={{ borderLeftColor: '#ef4444' }}>
              <h3>Rejected Requests</h3>
              <p className="stat-number" style={{ color: '#ef4444' }}>{stats.rejected || 0}</p>
            </div>
            <div className="stat-card" style={{ borderLeftColor: '#f59e0b' }}>
              <h3>Pending Requests</h3>
              <p className="stat-number" style={{ color: '#f59e0b' }}>{stats.pending || 0}</p>
            </div>
          </div>

          {/* Report Data Table */}
          <div className="section">
            <h2>Detailed Report Log ({reportData.dateRange || activeTab})</h2>
            {reportData.records?.length === 0 ? (
              <div className="empty-state">
                <h3>No records found for selected period</h3>
              </div>
            ) : (
              <div className="data-table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Visitor Name</th>
                      <th>Email / Contact</th>
                      <th>Host Employee</th>
                      <th>Visit Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.records.map(record => (
                      <tr key={record._id}>
                        <td><strong>{record.visitor?.name || 'N/A'}</strong></td>
                        <td>{record.visitor?.email}<br/><small>{record.visitor?.phone}</small></td>
                        <td>{record.employeeToVisit?.name || 'N/A'}</td>
                        <td>{new Date(record.visitDate).toLocaleDateString()}</td>
                        <td><span className={`badge badge-${record.status.toLowerCase()}`}>{record.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default VisitorReports;
