import React, { useState, useEffect } from 'react';
import { receptionistAPI } from '../../services/api';
import { CheckCircle, AlertCircle, Users } from 'lucide-react';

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
    setError(''); setSuccess('');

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex items-center space-x-3">
        <div className="p-3 bg-emerald-100 text-emerald-600 rounded-2xl">
          <CheckCircle className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Visitor Check-In Desk</h1>
          <p className="text-xs text-slate-500">Confirm identity and process check-in for host-approved visitors</p>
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

      {/* Approved Visitors Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-800">Approved Visitors Ready for Today ({visitors.length})</h2>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-500 text-sm">Loading approved visitor records...</div>
        ) : visitors.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-semibold text-slate-700">No approved visitors awaiting check-in</h3>
            <p className="text-xs text-slate-500 mt-1">Once host employees approve requests, they will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-200/80">
                <tr>
                  <th className="p-4">Visitor</th>
                  <th className="p-4">Contact</th>
                  <th className="p-4">Host Employee</th>
                  <th className="p-4">Expected Arrival</th>
                  <th className="p-4">Purpose</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visitors.map(v => (
                  <tr key={v._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 font-semibold text-slate-900">{v.visitor?.name}</td>
                    <td className="p-4 text-xs text-slate-500">{v.visitor?.phone}<br/>{v.visitor?.email}</td>
                    <td className="p-4 font-medium text-slate-800">{v.employeeToVisit?.name || 'N/A'}</td>
                    <td className="p-4 text-slate-500">{v.expectedArrivalTime}</td>
                    <td className="p-4 text-slate-600">{v.purpose}</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleCheckIn(v._id)}
                        disabled={loading}
                        className="btn-success-custom text-xs py-1.5 px-3"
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
