import React, { useState, useEffect } from 'react';
import { receptionistAPI } from '../../services/api';
import '../../styles/Dashboard.css';

const VisitorHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await receptionistAPI.getVisitorHistory({
        search,
        status: statusFilter,
        dateFrom,
        dateTo
      });
      setHistory(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching visitor history');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchHistory();
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('');
    setDateFrom('');
    setDateTo('');
    setTimeout(fetchHistory, 50);
  };

  return (
    <div className="dashboard">
      <h1>📜 Visitor History Log</h1>

      {error && <div className="error">{error}</div>}

      {/* Filter Toolbar */}
      <div className="section">
        <h2>Filter & Search Visitor Logs</h2>
        <form onSubmit={handleSearchSubmit}>
          <div className="form-row-3">
            <div className="form-group">
              <label>Search Visitor / Host</label>
              <input 
                type="text" 
                placeholder="Name or Email..."
                value={search} 
                onChange={e => setSearch(e.target.value)} 
              />
            </div>
            <div className="form-group">
              <label>Status Filter</label>
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option value="">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="CheckedIn">CheckedIn</option>
                <option value="CheckedOut">CheckedOut</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
            <div className="form-group">
              <label>Date From</label>
              <input 
                type="date" 
                value={dateFrom} 
                onChange={e => setDateFrom(e.target.value)} 
              />
            </div>
          </div>

          <div className="form-row" style={{ marginTop: '10px' }}>
            <div className="form-group">
              <label>Date To</label>
              <input 
                type="date" 
                value={dateTo} 
                onChange={e => setDateTo(e.target.value)} 
              />
            </div>
            <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end', gap: '10px' }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Filter Logs</button>
              <button type="button" className="btn btn-secondary" onClick={resetFilters}>Reset</button>
            </div>
          </div>
        </form>
      </div>

      {/* History Table */}
      <div className="section">
        <h2>Visitor Records ({history.length})</h2>
        {loading ? (
          <p>Loading records...</p>
        ) : history.length === 0 ? (
          <div className="empty-state">
            <h3>No visitor records match the specified filters</h3>
          </div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Visitor Name</th>
                  <th>Contact / Company</th>
                  <th>Host Employee</th>
                  <th>Visit Date</th>
                  <th>Check-In</th>
                  <th>Check-Out</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {history.map(item => (
                  <tr key={item._id}>
                    <td><strong>{item.visitor?.name || 'N/A'}</strong></td>
                    <td>{item.visitor?.email}<br/><small>{item.visitor?.company || 'Personal'}</small></td>
                    <td>{item.employeeToVisit?.name || 'N/A'}</td>
                    <td>{new Date(item.visitDate).toLocaleDateString()}</td>
                    <td>{item.checkInTime ? new Date(item.checkInTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '-'}</td>
                    <td>{item.checkOutTime ? new Date(item.checkOutTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '-'}</td>
                    <td><span className={`badge badge-${item.status.toLowerCase()}`}>{item.status}</span></td>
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

export default VisitorHistory;
