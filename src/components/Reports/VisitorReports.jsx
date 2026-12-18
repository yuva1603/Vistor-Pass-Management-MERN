import React, { useState, useEffect } from 'react';
import { reportsAPI } from '../../services/api';
import { FileText, Calendar, CheckCircle2, Clock, XCircle, AlertCircle } from 'lucide-react';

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
    setLoading(true); setError('');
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
    setLoading(true); setError('');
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

    setLoading(true); setError('');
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex items-center space-x-3">
        <div className="p-3 bg-sky-100 text-sky-600 rounded-2xl">
          <FileText className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Visitor Pass Reports & Analytics</h1>
          <p className="text-xs text-slate-500">Summary statistics and metrics across custom timeframe filters</p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('today')}
          className={`pb-3 px-4 font-semibold text-sm flex items-center space-x-2 border-b-2 transition-colors ${
            activeTab === 'today'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Today's Summary</span>
        </button>

        <button
          onClick={() => setActiveTab('week')}
          className={`pb-3 px-4 font-semibold text-sm flex items-center space-x-2 border-b-2 transition-colors ${
            activeTab === 'week'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>This Week's Summary</span>
        </button>

        <button
          onClick={() => setActiveTab('custom')}
          className={`pb-3 px-4 font-semibold text-sm flex items-center space-x-2 border-b-2 transition-colors ${
            activeTab === 'custom'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Custom Date Range</span>
        </button>
      </div>

      {activeTab === 'custom' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Select Custom Date Range</h2>
          <form onSubmit={handleCustomRange} className="flex flex-col sm:flex-row items-end gap-4">
            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Start Date *</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-600 mb-1">End Date *</label>
              <input
                type="date"
                required
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
            <button type="submit" className="btn-gradient text-sm">Generate Custom Report</button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-indigo-600 text-sm font-medium">Generating Report...</div>
      ) : reportData && (
        <>
          {/* Statistical Breakdown Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm border-l-4 border-l-indigo-600">
              <span className="text-xs font-semibold text-slate-500 uppercase">Total Passes</span>
              <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total || 0}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm border-l-4 border-l-emerald-500">
              <span className="text-xs font-semibold text-slate-500 uppercase">Approved</span>
              <p className="text-2xl font-bold text-emerald-600 mt-1">{stats.approved || 0}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm border-l-4 border-l-sky-500">
              <span className="text-xs font-semibold text-slate-500 uppercase">Checked In</span>
              <p className="text-2xl font-bold text-sky-600 mt-1">{stats.checkedIn || 0}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm border-l-4 border-l-slate-400">
              <span className="text-xs font-semibold text-slate-500 uppercase">Checked Out</span>
              <p className="text-2xl font-bold text-slate-700 mt-1">{stats.checkedOut || 0}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm border-l-4 border-l-rose-500">
              <span className="text-xs font-semibold text-slate-500 uppercase">Rejected</span>
              <p className="text-2xl font-bold text-rose-600 mt-1">{stats.rejected || 0}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm border-l-4 border-l-amber-500">
              <span className="text-xs font-semibold text-slate-500 uppercase">Pending</span>
              <p className="text-2xl font-bold text-amber-600 mt-1">{stats.pending || 0}</p>
            </div>
          </div>

          {/* Detailed Report Log Table */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">Detailed Report Records ({reportData.dateRange || activeTab})</h2>
            </div>
            {reportData.records?.length === 0 ? (
              <div className="p-12 text-center text-slate-400">No records found for specified timeframe.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-200/80">
                    <tr>
                      <th className="p-4">Visitor</th>
                      <th className="p-4">Contact</th>
                      <th className="p-4">Host Employee</th>
                      <th className="p-4">Visit Date</th>
                      <th className="p-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reportData.records.map(record => (
                      <tr key={record._id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-4 font-semibold text-slate-900">{record.visitor?.name || 'N/A'}</td>
                        <td className="p-4 text-xs text-slate-500">{record.visitor?.email}<br/>{record.visitor?.phone}</td>
                        <td className="p-4 font-medium text-slate-800">{record.employeeToVisit?.name || 'N/A'}</td>
                        <td className="p-4 text-slate-500">{new Date(record.visitDate).toLocaleDateString()}</td>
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
        </>
      )}
    </div>
  );
};

export default VisitorReports;
