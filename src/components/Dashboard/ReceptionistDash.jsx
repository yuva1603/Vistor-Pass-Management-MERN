import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { receptionistAPI } from '../../services/api';
import { Users, UserCheck, Clock, UserPlus, CheckCircle, LogOut, FileText, Search, History, AlertCircle } from 'lucide-react';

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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex items-center space-x-3 text-indigo-600 font-medium">
          <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <span>Loading Front Desk Portal...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Front Desk Reception Portal</h1>
        <p className="text-sm text-slate-500 mt-1">Register visitors, verify pass approvals, and process entry check-ins</p>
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm border-l-4 border-l-indigo-600 space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <span>Total Visitors Today</span>
            <Users className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-3xl font-bold text-slate-900">{stats?.todayVisitors || 0}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm border-l-4 border-l-emerald-500 space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <span>Currently Inside</span>
            <UserCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-3xl font-bold text-slate-900">{stats?.currentlyInside || 0}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm border-l-4 border-l-sky-500 space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <span>Ready for Check-In</span>
            <CheckCircle className="w-4 h-4 text-sky-500" />
          </div>
          <p className="text-3xl font-bold text-slate-900">{stats?.approvedPendingCheckIn || 0}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm border-l-4 border-l-amber-500 space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <span>Awaiting Approval</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-3xl font-bold text-slate-900">{stats?.pendingApprovals || 0}</p>
        </div>
      </div>

      {/* Quick Action Navigation Grid */}
      <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-800">Front Desk Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <button onClick={() => navigate('/receptionist/register-visitor')} className="p-4 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/50 transition-all text-left flex flex-col justify-between space-y-2 group">
            <UserPlus className="w-5 h-5 text-indigo-600 group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-xs text-slate-800">Register Visitor</span>
          </button>
          <button onClick={() => navigate('/receptionist/check-in')} className="p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 transition-all text-left flex flex-col justify-between space-y-2 group">
            <CheckCircle className="w-5 h-5 text-emerald-600 group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-xs text-slate-800">Check-In Desk</span>
          </button>
          <button onClick={() => navigate('/receptionist/check-out')} className="p-4 rounded-xl border border-slate-200 hover:border-rose-500 hover:bg-rose-50/50 transition-all text-left flex flex-col justify-between space-y-2 group">
            <LogOut className="w-5 h-5 text-rose-600 group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-xs text-slate-800">Check-Out Desk</span>
          </button>
          <button onClick={() => navigate('/receptionist/visitor-history')} className="p-4 rounded-xl border border-slate-200 hover:border-violet-500 hover:bg-violet-50/50 transition-all text-left flex flex-col justify-between space-y-2 group">
            <History className="w-5 h-5 text-violet-600 group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-xs text-slate-800">Visitor History</span>
          </button>
          <button onClick={() => navigate('/reports')} className="p-4 rounded-xl border border-slate-200 hover:border-sky-500 hover:bg-sky-50/50 transition-all text-left flex flex-col justify-between space-y-2 group">
            <FileText className="w-5 h-5 text-sky-600 group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-xs text-slate-800">Reports Portal</span>
          </button>
          <button onClick={() => navigate('/search')} className="p-4 rounded-xl border border-slate-200 hover:border-slate-500 hover:bg-slate-100/50 transition-all text-left flex flex-col justify-between space-y-2 group">
            <Search className="w-5 h-5 text-slate-600 group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-xs text-slate-800">Search Records</span>
          </button>
        </div>
      </div>

      {/* Today's Visitors Log */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">Today's Visitor Pass Requests ({todayVisitors.length})</h2>
        </div>
        {todayVisitors.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-semibold text-slate-700">No visitor requests registered today</h3>
            <p className="text-xs text-slate-500 mt-1">Click "Register Visitor" above to create a new pass.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-200/80">
                <tr>
                  <th className="p-4">Visitor</th>
                  <th className="p-4">Host Employee</th>
                  <th className="p-4">Expected Arrival</th>
                  <th className="p-4">Purpose</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {todayVisitors.map(v => (
                  <tr key={v._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4">
                      <p className="font-semibold text-slate-900">{v.visitor?.name}</p>
                      <p className="text-xs text-slate-400">{v.visitor?.phone} | {v.visitor?.company || 'Personal'}</p>
                    </td>
                    <td className="p-4 font-medium text-slate-800">{v.employeeToVisit?.name || 'N/A'}</td>
                    <td className="p-4 text-slate-500">{v.expectedArrivalTime}</td>
                    <td className="p-4 text-slate-600">{v.purpose}</td>
                    <td className="p-4">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
                        v.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' :
                        v.status === 'CheckedIn' ? 'bg-sky-100 text-sky-700' :
                        v.status === 'Pending' ? 'bg-amber-100 text-amber-700' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {v.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {v.status === 'Approved' ? (
                        <button onClick={() => handleCheckIn(v._id)} className="btn-success-custom text-xs py-1.5 px-3">
                          Check-In
                        </button>
                      ) : v.status === 'CheckedIn' ? (
                        <span className="text-xs font-bold text-emerald-600">🟢 Inside Premises</span>
                      ) : (
                        <span className="text-xs text-slate-400">Awaiting Host Review</span>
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
