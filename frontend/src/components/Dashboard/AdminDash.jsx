import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import { Users, UserCheck, Clock, Calendar, UserPlus, Briefcase, FileText, History, Trash2, X, CheckCircle, AlertCircle } from 'lucide-react';

const AdminDash = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modals state
  const [showUserModal, setShowUserModal] = useState(false);
  const [showEmpModal, setShowEmpModal] = useState(false);
  const [showActivityModal, setShowActivityModal] = useState(false);

  // Form states
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'Employee', department: '', designation: '', phone: '' });
  const [empForm, setEmpForm] = useState({ name: '', email: '', department: 'Engineering', designation: 'Staff', phone: '' });

  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [dashRes, usersRes, empRes] = await Promise.all([
        adminAPI.getDashboard(),
        adminAPI.getUsers(),
        adminAPI.getEmployees()
      ]);
      setStats(dashRes.data);
      setUsers(usersRes.data);
      setEmployees(empRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error loading administrator dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      await adminAPI.createUser(userForm);
      setSuccess('User account created successfully!');
      setShowUserModal(false);
      setUserForm({ name: '', email: '', password: '', role: 'Employee', department: '', designation: '', phone: '' });
      fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create user');
    }
  };

  const handleCreateEmployee = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      await adminAPI.createEmployee(empForm);
      setSuccess('Employee record created successfully!');
      setShowEmpModal(false);
      setEmpForm({ name: '', email: '', department: 'Engineering', designation: 'Staff', phone: '' });
      fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create employee');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await adminAPI.deleteUser(userId);
      setSuccess('User deleted successfully');
      fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleViewActivityLogs = async () => {
    try {
      const res = await adminAPI.getActivityHistory();
      setActivityLogs(res.data);
      setShowActivityModal(true);
    } catch (err) {
      setError('Failed to fetch activity logs');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex items-center space-x-3 text-indigo-600 font-medium">
          <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <span>Loading Admin Portal...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">System Administrator Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">Manage users, employee profiles, and system audit logs</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setShowUserModal(true)} className="btn-gradient flex items-center space-x-1.5 text-sm">
            <UserPlus className="w-4 h-4" />
            <span>Create User</span>
          </button>
          <button onClick={() => setShowEmpModal(true)} className="btn-secondary-custom flex items-center space-x-1.5 text-sm">
            <Briefcase className="w-4 h-4" />
            <span>Add Employee</span>
          </button>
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

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm border-l-4 border-l-indigo-600 space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <span>Today's Visitors</span>
            <Users className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-3xl font-bold text-slate-900">{stats?.todayVisitors || 0}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm border-l-4 border-l-sky-500 space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <span>Currently Inside</span>
            <UserCheck className="w-4 h-4 text-sky-500" />
          </div>
          <p className="text-3xl font-bold text-slate-900">{stats?.currentlyInside || 0}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm border-l-4 border-l-amber-500 space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <span>Pending Approvals</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-3xl font-bold text-slate-900">{stats?.pendingRequests || 0}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm border-l-4 border-l-emerald-500 space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <span>Total Employees</span>
            <Briefcase className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-3xl font-bold text-slate-900">{stats?.totalEmployees || 0}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm border-l-4 border-l-violet-500 space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <span>Scheduled (Future)</span>
            <Calendar className="w-4 h-4 text-violet-500" />
          </div>
          <p className="text-3xl font-bold text-slate-900">{stats?.scheduledVisitors || 0}</p>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-800">Quick Administrative Tools</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button onClick={() => setShowUserModal(true)} className="p-4 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/50 transition-all text-left flex flex-col justify-between space-y-2 group">
            <UserPlus className="w-5 h-5 text-indigo-600 group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-sm text-slate-800">Add User</span>
          </button>
          <button onClick={() => setShowEmpModal(true)} className="p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 transition-all text-left flex flex-col justify-between space-y-2 group">
            <Briefcase className="w-5 h-5 text-emerald-600 group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-sm text-slate-800">Add Employee</span>
          </button>
          <button onClick={() => navigate('/reports')} className="p-4 rounded-xl border border-slate-200 hover:border-sky-500 hover:bg-sky-50/50 transition-all text-left flex flex-col justify-between space-y-2 group">
            <FileText className="w-5 h-5 text-sky-600 group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-sm text-slate-800">Reports Portal</span>
          </button>
          <button onClick={handleViewActivityLogs} className="p-4 rounded-xl border border-slate-200 hover:border-violet-500 hover:bg-violet-50/50 transition-all text-left flex flex-col justify-between space-y-2 group">
            <History className="w-5 h-5 text-violet-600 group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-sm text-slate-800">Audit Logs</span>
          </button>
        </div>
      </div>

      {/* User Accounts Directory */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">Active System Accounts ({users.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-200/80">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map(u => (
                <tr key={u._id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-4 font-semibold text-slate-900">{u.name}</td>
                  <td className="p-4 text-slate-500">{u.email}</td>
                  <td className="p-4">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
                      u.role === 'Admin' ? 'bg-indigo-100 text-indigo-700' :
                      u.role === 'Receptionist' ? 'bg-emerald-100 text-emerald-700' :
                      'bg-amber-100 text-amber-700'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="inline-flex items-center text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      🟢 Active
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button onClick={() => handleDeleteUser(u._id)} className="text-rose-600 hover:text-rose-800 hover:bg-rose-50 p-2 rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Employees Directory */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">Employee Profiles Directory ({employees.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-200/80">
              <tr>
                <th className="p-4">Employee Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Department</th>
                <th className="p-4">Designation</th>
                <th className="p-4">Phone</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.map(emp => (
                <tr key={emp._id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-4 font-semibold text-slate-900">{emp.name}</td>
                  <td className="p-4 text-slate-500">{emp.email}</td>
                  <td className="p-4">{emp.department}</td>
                  <td className="p-4">{emp.designation}</td>
                  <td className="p-4 text-slate-500">{emp.phone || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      {showUserModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900">Create User Account</h2>
              <button onClick={() => setShowUserModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name *</label>
                <input type="text" required value={userForm.name} onChange={e => setUserForm({ ...userForm, name: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address *</label>
                <input type="email" required value={userForm.email} onChange={e => setUserForm({ ...userForm, email: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Password *</label>
                <input type="password" required value={userForm.password} onChange={e => setUserForm({ ...userForm, password: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Role *</label>
                <select value={userForm.role} onChange={e => setUserForm({ ...userForm, role: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600">
                  <option value="Admin">Admin</option>
                  <option value="Receptionist">Receptionist</option>
                  <option value="Employee">Employee</option>
                </select>
              </div>
              {userForm.role === 'Employee' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Department</label>
                    <input type="text" value={userForm.department} onChange={e => setUserForm({ ...userForm, department: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" placeholder="Engineering, HR, etc." />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Designation</label>
                    <input type="text" value={userForm.designation} onChange={e => setUserForm({ ...userForm, designation: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" placeholder="Lead Developer" />
                  </div>
                </>
              )}
              <div className="pt-2 flex justify-end space-x-2">
                <button type="button" onClick={() => setShowUserModal(false)} className="btn-secondary-custom">Cancel</button>
                <button type="submit" className="btn-gradient">Create Account</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Employee Modal */}
      {showEmpModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900">Add Employee Record</h2>
              <button onClick={() => setShowEmpModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateEmployee} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Employee Name *</label>
                <input type="text" required value={empForm.name} onChange={e => setEmpForm({ ...empForm, name: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address *</label>
                <input type="email" required value={empForm.email} onChange={e => setEmpForm({ ...empForm, email: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Department</label>
                <input type="text" value={empForm.department} onChange={e => setEmpForm({ ...empForm, department: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Designation</label>
                <input type="text" value={empForm.designation} onChange={e => setEmpForm({ ...empForm, designation: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Phone</label>
                <input type="tel" value={empForm.phone} onChange={e => setEmpForm({ ...empForm, phone: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              </div>
              <div className="pt-2 flex justify-end space-x-2">
                <button type="button" onClick={() => setShowEmpModal(false)} className="btn-secondary-custom">Cancel</button>
                <button type="submit" className="btn-gradient">Save Employee</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Activity Logs Modal */}
      {showActivityModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 shrink-0">
              <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                <History className="w-5 h-5 text-indigo-600" />
                <span>Audit Activity History</span>
              </h2>
              <button onClick={() => setShowActivityModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider sticky top-0 border-b border-slate-200">
                  <tr>
                    <th className="p-3">Timestamp</th>
                    <th className="p-3">Action</th>
                    <th className="p-3">Performed By</th>
                    <th className="p-3">Visitor</th>
                    <th className="p-3">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activityLogs.length === 0 ? (
                    <tr><td colSpan="5" className="p-4 text-center text-slate-400">No activity logs recorded yet.</td></tr>
                  ) : (
                    activityLogs.map(log => (
                      <tr key={log._id} className="hover:bg-slate-50">
                        <td className="p-3 whitespace-nowrap text-slate-500">{new Date(log.timestamp).toLocaleString()}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full font-semibold ${
                            log.action === 'Approved' ? 'bg-emerald-100 text-emerald-800' :
                            log.action === 'CheckedIn' ? 'bg-sky-100 text-sky-800' :
                            log.action === 'Rejected' ? 'bg-rose-100 text-rose-800' :
                            'bg-slate-100 text-slate-700'
                          }`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="p-3 font-medium text-slate-800">{log.performedBy?.name || 'System'} ({log.performedBy?.role})</td>
                        <td className="p-3">{log.visitorRequest?.visitor?.name || 'N/A'}</td>
                        <td className="p-3 text-slate-500">{log.remarks || '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDash;
