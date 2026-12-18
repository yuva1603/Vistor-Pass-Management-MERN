import React, { useState, useEffect } from 'react';
import { receptionistAPI } from '../../services/api';
import { LogOut, AlertCircle, CheckCircle, Clock } from 'lucide-react';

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
    setError(''); setSuccess('');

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex items-center space-x-3">
        <div className="p-3 bg-rose-100 text-rose-600 rounded-2xl">
          <LogOut className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Visitor Check-Out Desk</h1>
          <p className="text-xs text-slate-500">Record visitor departure timestamps and release active pass</p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center space-x-2">
          <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-800">Visitors Currently Inside Premises ({visitors.length})</h2>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-500 text-sm">Loading active visitors...</div>
        ) : visitors.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-semibold text-slate-700">No visitors currently inside</h3>
            <p className="text-xs text-slate-500 mt-1">All checked-in visitors have departed the facility.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-200/80">
                <tr>
                  <th className="p-4">Visitor</th>
                  <th className="p-4">Host Employee</th>
                  <th className="p-4">Check-In Time</th>
                  <th className="p-4">Duration Inside</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visitors.map(v => {
                  const checkInDate = new Date(v.checkInTime);
                  const durationMinutes = Math.max(0, Math.floor((new Date() - checkInDate) / 60000));

                  return (
                    <tr key={v._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4">
                        <p className="font-semibold text-slate-900">{v.visitor?.name}</p>
                        <p className="text-xs text-slate-400">{v.visitor?.company || 'Personal'}</p>
                      </td>
                      <td className="p-4 font-medium text-slate-800">{v.employeeToVisit?.name || 'N/A'}</td>
                      <td className="p-4 text-slate-500">{formatTime(v.checkInTime)}</td>
                      <td className="p-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-sky-100 text-sky-800">
                          {durationMinutes} mins
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleCheckOut(v._id)}
                          disabled={loading}
                          className="btn-danger-custom text-xs py-1.5 px-3"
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
