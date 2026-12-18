import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { Building2, LogIn, ShieldAlert, KeyRound, Mail, Eye, EyeOff } from 'lucide-react';

const Login = ({ setUser }) => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const signIn = async (email, password) => {
    setLoading(true);
    setError('');

    try {
      const res = await authAPI.login(email, password);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      
      if (res.data.user.role === 'Admin') navigate('/admin/dashboard');
      else if (res.data.user.role === 'Receptionist') navigate('/receptionist/dashboard');
      else if (res.data.user.role === 'Employee') navigate('/employee/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    signIn(formData.email, formData.password);
  };

  const demoAccounts = [
    { role: 'Admin', email: 'admin@test.com', hint: 'Users, reports, activity log', color: 'text-indigo-700' },
    { role: 'Receptionist', email: 'receptionist@test.com', hint: 'Register, check in, check out', color: 'text-emerald-700' },
    { role: 'Employee', email: 'employee@test.com', hint: 'Approve or reject your visitors', color: 'text-amber-700' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-md w-full bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white/20">
        
        {/* Header Icon */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-14 h-14 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30 mb-3">
            <Building2 className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Visitor Pass Management</h1>
          <p className="text-sm text-slate-500 font-medium">Enterprise Security & Access Control</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start space-x-3">
            <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
            <h2 className="text-lg font-bold text-slate-800 text-center mb-2">Sign In to Dashboard</h2>

            <div className="relative">
              <Mail className="w-5 h-5 text-slate-400 absolute left-3 top-3.5" />
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>

            <div className="relative">
              <KeyRound className="w-5 h-5 text-slate-400 absolute left-3 top-3.5" />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                required
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword(prev => !prev)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 focus:outline-none"
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/25 transition-all duration-200 flex items-center justify-center space-x-2"
            >
              <LogIn className="w-5 h-5" />
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
            </button>

            <div className="mt-6 space-y-2">
              <p className="text-xs font-semibold text-slate-700">Try the live demo, one click per role:</p>
              {demoAccounts.map((d) => (
                <button
                  key={d.role}
                  type="button"
                  disabled={loading}
                  onClick={() => signIn(d.email, 'password123')}
                  className="w-full flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-xs hover:border-indigo-400 hover:bg-indigo-50 transition disabled:opacity-60"
                >
                  <span>
                    <span className={`block text-sm font-semibold ${d.color}`}>{d.role}</span>
                    <span className="text-slate-500">{d.hint}</span>
                  </span>
                  <LogIn className="w-4 h-4 text-slate-400" />
                </button>
              ))}
              <p className="text-center text-[11px] text-slate-400">Demo password for all roles: password123. New accounts are created by an Admin.</p>
            </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
