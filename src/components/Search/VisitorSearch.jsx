import React, { useState, useEffect } from 'react';
import { reportsAPI } from '../../services/api';
import { Search, RefreshCw, AlertCircle, Users } from 'lucide-react';

const VisitorSearch = () => {
  const [visitorName, setVisitorName] = useState('');
  const [employeeName, setEmployeeName] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [status, setStatus] = useState('');

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    handleSearch();
  }, []);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    setLoading(true); setError('');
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
    setVisitorName(''); setEmployeeName(''); setVisitDate(''); setStatus('');
    setTimeout(() => {
      reportsAPI.searchVisitors({}).then(res => setResults(res.data));
    }, 50);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex items-center space-x-3">
        <div className="p-3 bg-indigo-100 text-indigo-600 rounded-2xl">
          <Search className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Multi-Criteria Search Engine</h1>
          <p className="text-xs text-slate-500">Query visitor passes by visitor name, host name, status, or date</p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter Form */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Visitor Name</label>
              <input
                type="text"
                placeholder="Search visitor name..."
                value={visitorName}
                onChange={e => setVisitorName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Host Employee Name</label>
              <input
                type="text"
                placeholder="Search employee name..."
                value={employeeName}
                onChange={e => setEmployeeName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Visit Date</label>
              <input
                type="date"
                value={visitDate}
                onChange={e => setVisitDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Pass Status</label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              >
                <option value="">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="CheckedIn">CheckedIn</option>
                <option value="CheckedOut">CheckedOut</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <button type="button" onClick={handleReset} className="btn-secondary-custom text-xs flex items-center space-x-1">
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button type="submit" className="btn-gradient text-xs flex items-center space-x-1" disabled={loading}>
              <Search className="w-3.5 h-3.5" />
              <span>{loading ? 'Searching...' : 'Search Visitors'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-800">Search Results ({results.length})</h2>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-500 text-sm">Querying database...</div>
        ) : results.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-semibold text-slate-700">No matching visitor pass records found</h3>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-200/80">
                <tr>
                  <th className="p-4">Visitor</th>
                  <th className="p-4">Contact</th>
                  <th className="p-4">Host Employee</th>
                  <th className="p-4">Visit Date</th>
                  <th className="p-4">Expected Arrival</th>
                  <th className="p-4">Purpose</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {results.map(record => (
                  <tr key={record._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4">
                      <p className="font-semibold text-slate-900">{record.visitor?.name || 'N/A'}</p>
                      <p className="text-xs text-slate-400">{record.visitor?.company || 'Personal'}</p>
                    </td>
                    <td className="p-4 text-xs text-slate-500">{record.visitor?.email}<br/>{record.visitor?.phone}</td>
                    <td className="p-4 font-medium text-slate-800">{record.employeeToVisit?.name || 'N/A'}</td>
                    <td className="p-4 text-slate-500">{new Date(record.visitDate).toLocaleDateString()}</td>
                    <td className="p-4 text-slate-500">{record.expectedArrivalTime}</td>
                    <td className="p-4 text-slate-600">{record.purpose}</td>
                    <td className="p-4">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
                        record.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' :
                        record.status === 'CheckedIn' ? 'bg-sky-100 text-sky-700' :
                        record.status === 'CheckedOut' ? 'bg-slate-100 text-slate-600' :
                        record.status === 'Rejected' ? 'bg-rose-100 text-rose-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {record.status}
                      </span>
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

export default VisitorSearch;
