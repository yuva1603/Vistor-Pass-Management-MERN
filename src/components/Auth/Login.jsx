import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Briefcase, ConciergeBell, Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';
import { authAPI } from '../../services/api';
import { Alert, apiError } from '../ui.jsx';

const HOME = { Admin: '/admin/dashboard', Receptionist: '/receptionist/dashboard', Employee: '/employee/dashboard' };

const DEMOS = [
  { role: 'Receptionist', email: 'receptionist@test.com', icon: ConciergeBell, text: 'Register visitors, check them in and out' },
  { role: 'Employee', email: 'employee@test.com', icon: Briefcase, text: 'Approve or decline your own visitors' },
  { role: 'Admin', email: 'admin@test.com', icon: ShieldCheck, text: 'Manage staff, see reports and the activity log' },
];

export default function Login({ setUser }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const signIn = async (mail, pass, key) => {
    setBusy(key);
    setError('');
    try {
      const { data } = await authAPI.login(mail, pass);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
      navigate(HOME[data.user.role] || '/');
    } catch (err) {
      setError(apiError(err, 'Could not sign in. Please check your email and password.'));
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left: what this is */}
      <div className="hidden flex-col justify-between bg-slate-900 p-12 text-white lg:flex">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600"><BadgeCheck className="h-5 w-5" /></span>
          <span className="font-semibold">Visitor Pass</span>
        </div>
        <div>
          <h1 className="max-w-md text-4xl font-bold leading-tight tracking-tight">Replace the paper visitor register at your front desk.</h1>
          <ul className="mt-8 space-y-4 text-slate-300">
            {['Reception registers a visitor in under a minute', 'The host employee approves from their own screen', 'Check-in, check-out and reports, all in one place'].map((t) => (
              <li key={t} className="flex items-start gap-3">
                <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600/20 text-blue-400">✓</span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-slate-500">MERN stack · role-based access · built by Yuvaraj G</p>
      </div>

      {/* Right: sign in */}
      <div className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white"><BadgeCheck className="h-5 w-5" /></span>
            <span className="font-semibold text-slate-900">Visitor Pass</span>
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Try the live demo</h2>
          <p className="mt-1 text-sm text-slate-500">Pick a role. No sign-up needed.</p>

          <div className="mt-6 space-y-3">
            {DEMOS.map(({ role, email: mail, icon: Icon, text }) => (
              <button
                key={role}
                onClick={() => signIn(mail, 'password123', role)}
                disabled={!!busy}
                className="group flex w-full items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-blue-400 hover:shadow disabled:opacity-60"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="flex-1">
                  <span className="block font-semibold text-slate-900">Continue as {role}</span>
                  <span className="block text-sm text-slate-500">{text}</span>
                </span>
                {busy === role ? <Loader2 className="h-5 w-5 animate-spin text-blue-600" /> : <ArrowRight className="h-5 w-5 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-600" />}
              </button>
            ))}
          </div>

          <div className="my-8 flex items-center gap-3 text-xs text-slate-400">
            <span className="h-px flex-1 bg-slate-200" />or sign in with your account<span className="h-px flex-1 bg-slate-200" />
          </div>

          <Alert>{error}</Alert>

          <form onSubmit={(e) => { e.preventDefault(); signIn(email, password, 'form'); }} className="space-y-4">
            <label className="block">
              <span className="label">Email</span>
              <input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" />
            </label>
            <label className="block">
              <span className="label">Password</span>
              <span className="relative block">
                <input className="input pr-10" type={show ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" onClick={() => setShow((s) => !s)} className="absolute inset-y-0 right-0 px-3 text-slate-400 hover:text-slate-600" aria-label={show ? 'Hide password' : 'Show password'}>
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </span>
            </label>
            <button type="submit" className="btn-primary w-full" disabled={!!busy}>
              {busy === 'form' && <Loader2 className="h-4 w-4 animate-spin" />}Sign in
            </button>
          </form>
          <p className="mt-4 text-center text-xs text-slate-400">Accounts are created by an Admin. Demo password: password123</p>
        </div>
      </div>
    </div>
  );
}
