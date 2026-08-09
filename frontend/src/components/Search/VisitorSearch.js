import React, { useState, useEffect } from 'react';
import { reportsAPI } from '../../services/api';
import '../../styles/Dashboard.css';

const VisitorSearch = () => {
  const [visitorName, setVisitorName] = useState('');
  const [employeeName, setEmployeeName] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [status, setStatus] = useState('');

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    // Perform initial fetch on mount
    handleSearch();
  }, []);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError('');
    setHasSearched(true);
    try {
      const res = await reportsAPI.searchVisitors({
        visitorName,
        employeeName,
        visitDate,
        status
      });
      setResults(res.data);
    } catch (err) {
      setError('Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setVisitorName('');
    setEmployeeName('');
    setVisitDate('');
    setStatus('');
    setTimeout(() => {
      reportsAPI.searchVisitors({}).then(res => setResults(res.data));
    }, 50);
  };

  return (
    <div className="dashboard">
      <h1>🔍 Advanced Visitor Search</h1>

      {error && <div className="error">{error}</div>}

      {/* Search Form */}
      <div className="section">
        <h2>Multi-Criteria Search Engine</h2>
        <form onSubmit={handleSearch}>
          <div className="form-row">
            <div className="form-group">
              <label>Visitor Name</label>
              <input
                type="text"
                placeholder="Search by visitor name..."
                value={visitorName}
                onChange={e => setVisitorName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Host Employee Name</label>
              <input
                type="text"
                placeholder="Search by employee name..."
                value={employeeName}
                onChange={e => setEmployeeName(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Visit Date</label>
              <input
                type="date"
                value={visitDate}
                onChange={e => setVisitDate(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Pass Status</label>
              <select value={status} onChange={e => setStatus(e.target.value)}>
                <option value="">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="CheckedIn">CheckedIn</option>
                <option value="CheckedOut">CheckedOut</option>
                <option value="Rejected">Rejected</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="action-buttons">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Searching...' : '🔍 Search Visitors'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleReset}>
              Reset Filters
            </button>
          </div>
        </form>
      </div>

      {/* Search Results Table */}
      <div className="section">
        <h2>Search Results ({results.length})</h2>
        {loading ? (
          <p>Searching records...</p>
        ) : results.length === 0 ? (
          <div className="empty-state">
            <h3>No matching visitor pass records found</h3>
            <p>Try refining your search terms or clearing specific filters.</p>
          </div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Visitor Name</th>
                  <th>Contact Info</th>
                  <th>Host Employee</th>
                  <th>Visit Date</th>
                  <th>Expected Arrival</th>
                  <th>Purpose</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {results.map(record => (
                  <tr key={record._id}>
                    <td>
                      <strong>{record.visitor?.name || 'N/A'}</strong><br/>
                      <small>{record.visitor?.company || 'Personal'}</small>
                    </td>
                    <td>{record.visitor?.email}<br/><small>{record.visitor?.phone}</small></td>
                    <td>{record.employeeToVisit?.name || 'N/A'}</td>
                    <td>{new Date(record.visitDate).toLocaleDateString()}</td>
                    <td>{record.expectedArrivalTime}</td>
                    <td>{record.purpose}</td>
                    <td><span className={`badge badge-${record.status.toLowerCase()}`}>{record.status}</span></td>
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

export default VisitorSearch;
