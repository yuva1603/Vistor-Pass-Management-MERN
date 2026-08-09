import React, { useState, useEffect } from 'react';
import { employeeAPI } from '../../services/api';
import { Clock, CheckCircle2, XCircle, AlertCircle, CheckCircle, X, History } from 'lucide-react';

const PendingRequests = () => {
  const [requests, setRequests] = useState([]);
  const [allRequests, setAllRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Remarks modal
  const [selectedReq, setSelectedReq] = useState(null);
  const [actionType, setActionType] = useState('');
  const [remarks, setRemarks] = useState('');

  const [activeTab, setActiveTab] = useState('pending'); // 'pending' or 'history'

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    setError('');
    try {
      const [pendingRes, allRes] = await Promise.all([
        employeeAPI.getPendingRequests(),
        employeeAPI.getAllRequests()
      ]);
      setRequests(pendingRes.data);
      setAllRequests(allRes.data);
    } catch (err) {
      setError('Failed to fetch requests');
    } finally {
      setLoading(false);
    }
  };

  const openActionModal = (req, type) => {
    setSelectedReq(req);
    setActionType(type);
    setRemarks('');
  };

  const handleSubmitAction = async (e) => {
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
      fetchRequests();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex items-center space-x-3">
        <div className="p-3 bg-amber-100 text-amber-600 rounded-2xl">
          <Clock className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Assigned Visitor Requests</h1>
          <p className="text-xs text-slate-500">Review pending visitor entry passes assigned to your profile</p>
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

      {/* Tabs Nav */}
      <div className="flex space-x-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('pending')}
          className={`pb-3 px-4 font-semibold text-sm flex items-center space-x-2 border-b-2 transition-colors ${
            activeTab === 'pending'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Pending Approvals ({requests.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`pb-3 px-4 font-semibold text-sm flex items-center space-x-2 border-b-2 transition-colors ${
            activeTab === 'history'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Full History ({allRequests.length})</span>
        </button>
      </div>

      {activeTab === 'pending' ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-slate-500 text-sm">Loading pending requests...</div>
          ) : requests.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
              <h3 className="font-semibold text-slate-700">No pending visitor requests</h3>
              <p className="text-xs text-slate-500 mt-1">All visitor pass requests assigned to you have been reviewed.</p>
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
                  {requests.map(req => (
                    <tr key={req._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 font-semibold text-slate-900">{req.visitor?.name}</td>
                      <td className="p-4">
                        <p className="text-slate-700">{req.visitor?.company || 'Personal'}</p>
                        <p className="text-xs text-slate-400">{req.visitor?.email} | {req.visitor?.phone}</p>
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
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-200/80">
                <tr>
                  <th className="p-4">Visitor</th>
                  <th className="p-4">Visit Date</th>
                  <th className="p-4">Purpose</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allRequests.map(req => (
                  <tr key={req._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 font-semibold text-slate-900">{req.visitor?.name}</td>
                    <td className="p-4 text-slate-500">{new Date(req.visitDate).toLocaleDateString()}</td>
                    <td className="p-4 text-slate-600">{req.purpose}</td>
                    <td className="p-4">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
                        req.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' :
                        req.status === 'CheckedIn' ? 'bg-sky-100 text-sky-700' :
                        req.status === 'Rejected' ? 'bg-rose-100 text-rose-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {req.status}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-slate-500">{req.remarks || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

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

            <form onSubmit={handleSubmitAction} className="space-y-3">
              <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
                <p><strong>Visitor:</strong> {selectedReq.visitor?.name}</p>
                <p><strong>Purpose:</strong> {selectedReq.purpose}</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Remarks {actionType === 'reject' ? '*' : '(Optional)'}
                </label>
                <textarea
                  rows="3"
                  value={remarks}
                  onChange={e => setRemarks(e.target.value)}
                  placeholder={actionType === 'approve' ? 'e.g. Approved. Proceed to Conference Room B' : 'e.g. Out of office on requested date'}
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

export default PendingRequests;
