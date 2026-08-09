import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeeAPI } from '../../services/api';
import { Clock, CheckCircle2, XCircle, AlertCircle, CheckCircle, X } from 'lucide-react';

const EmployeeDash = () => {
  const [stats, setStats] = useState(null);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Remarks modal state
  const [selectedReq, setSelectedReq] = useState(null);
  const [actionType, setActionType] = useState(''); // 'approve' or 'reject'
  const [remarks, setRemarks] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, reqsRes] = await Promise.all([
        employeeAPI.getDashboardStats(),
        employeeAPI.getPendingRequests()
      ]);
      setStats(statsRes.data);
      setPendingRequests(reqsRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error loading employee workspace');
    } finally {
      setLoading(false);
    }
  };

  const openActionModal = (req, type) => {
    setSelectedReq(req);
    setActionType(type);
    setRemarks('');
  };

  const submitAction = async (e) => {
    e.preventDefault();
    if (!selectedReq) return;

    setError(''); setSuccess('');
    try {
      if (actionType === 'approve') {
        await employeeAPI.approveRequest(selectedReq._id, remarks);
        setSuccess('Visitor request approved successfully!');
      } else {
        await employeeAPI.rejectRequest(selectedReq._id, remarks);
        setSuccess('Visitor request rejected.');
      }
      setSelectedReq(null);
      fetchDashboardData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex items-center space-x-3 text-indigo-600 font-medium">
          <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <span>Loading Employee Workspace...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Employee Approval Workspace</h1>
        <p className="text-sm text-slate-500 mt-1">Review visitor requests, grant approvals, or add visit instructions</p>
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

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm border-l-4 ${
          stats?.pendingCount >= 3 ? 'border-l-rose-500' : 'border-l-amber-500'
        } space-y-2`}>
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <span>Pending Requests</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex items-baseline space-x-2">
            <p className="text-3xl font-bold text-slate-900">{stats?.pendingCount || 0}</p>
            <span className="text-xs text-slate-400 font-medium">/ 3 Max (Rule 5)</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm border-l-4 border-l-emerald-500 space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <span>Approved Visits Today</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-3xl font-bold text-slate-900">{stats?.approvedTodayCount || 0}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm border-l-4 border-l-indigo-600 space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <span>Total Requests Received</span>
            <Clock className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-3xl font-bold text-slate-900">{stats?.totalCount || 0}</p>
        </div>
      </div>

      {/* Pending Requests Section */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">Visitor Requests Awaiting Approval</h2>
          <button onClick={() => navigate('/employee/pending-requests')} className="text-xs font-semibold text-indigo-600 hover:underline">
            View All Pending ({pendingRequests.length})
          </button>
        </div>

        {pendingRequests.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
            <h3 className="font-semibold text-slate-700">🎉 All caught up!</h3>
            <p className="text-xs text-slate-500 mt-1">You have reviewed all visitor pass requests assigned to you.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-200/80">
                <tr>
                  <th className="p-4">Visitor</th>
                  <th className="p-4">Company / Email</th>
                  <th className="p-4">Visit Date</th>
                  <th className="p-4">Arrival Time</th>
                  <th className="p-4">Purpose</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendingRequests.map(req => (
                  <tr key={req._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 font-semibold text-slate-900">{req.visitor?.name}</td>
                    <td className="p-4">
                      <p className="text-slate-700">{req.visitor?.company || 'Personal'}</p>
                      <p className="text-xs text-slate-400">{req.visitor?.email}</p>
                    </td>
                    <td className="p-4 font-medium text-slate-700">{new Date(req.visitDate).toLocaleDateString()}</td>
                    <td className="p-4 text-slate-500">{req.expectedArrivalTime}</td>
                    <td className="p-4 text-slate-600">{req.purpose}</td>
                    <td className="p-4 text-right space-x-2 whitespace-nowrap">
                      <button onClick={() => openActionModal(req, 'approve')} className="btn-success-custom text-xs py-1.5 px-3">
                        Approve
                      </button>
                      <button onClick={() => openActionModal(req, 'reject')} className="btn-danger-custom text-xs py-1.5 px-3">
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Action Modal */}
      {selectedReq && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                {actionType === 'approve' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600" />
                )}
                <span>{actionType === 'approve' ? 'Approve Request' : 'Reject Request'}</span>
              </h2>
              <button onClick={() => setSelectedReq(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={submitAction} className="space-y-3">
              <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
                <p><strong>Visitor:</strong> {selectedReq.visitor?.name}</p>
                <p><strong>Purpose:</strong> {selectedReq.purpose}</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Add Remarks {actionType === 'reject' ? '*' : '(Optional)'}
                </label>
                <textarea
                  rows="3"
                  value={remarks}
                  onChange={e => setRemarks(e.target.value)}
                  placeholder={actionType === 'approve' ? 'e.g. Approved. Please bring ID to Conference Room B' : 'e.g. Not available on requested date'}
                  required={actionType === 'reject'}
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                ></textarea>
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button type="button" onClick={() => setSelectedReq(null)} className="btn-secondary-custom">Cancel</button>
                <button type="submit" className={actionType === 'approve' ? 'btn-success-custom' : 'btn-danger-custom'}>
                  Confirm {actionType === 'approve' ? 'Approval' : 'Rejection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default EmployeeDash;
