// App frame: fixed sidebar on desktop, slide-in menu on phones.
import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BadgeCheck, ClipboardList, FileBarChart, History, LayoutDashboard, LogIn, LogOut, Menu, Search, UserPlus, Users, X,
} from 'lucide-react';
import { Avatar, cx } from './ui.jsx';

const NAV = {
  Admin: [
    { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/admin/team', label: 'Team & access', icon: Users },
    { to: '/admin/activity', label: 'Activity log', icon: ClipboardList },
    { to: '/reports', label: 'Reports', icon: FileBarChart },
    { to: '/search', label: 'Find a visit', icon: Search },
  ],
  Receptionist: [
    { to: '/receptionist/dashboard', label: 'Today', icon: LayoutDashboard },
    { to: '/receptionist/register-visitor', label: 'Register visitor', icon: UserPlus },
    { to: '/receptionist/check-in', label: 'Check in', icon: LogIn },
    { to: '/receptionist/check-out', label: 'Check out', icon: LogOut },
    { to: '/receptionist/visitor-history', label: 'Visit history', icon: History },
    { to: '/reports', label: 'Reports', icon: FileBarChart },
    { to: '/search', label: 'Find a visit', icon: Search },
  ],
  Employee: [
    { to: '/employee/dashboard', label: 'My visitors', icon: LayoutDashboard },
    { to: '/employee/pending-requests', label: 'All requests', icon: ClipboardList },
  ],
};

function Brand() {
  return (
    <div className="flex items-center gap-2.5 px-2">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
        <BadgeCheck className="h-5 w-5" />
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-bold text-slate-900">Visitor Pass</span>
        <span className="block text-xs text-slate-500">Front desk system</span>
      </span>
    </div>
  );
}

function Sidebar({ user, onLogout, onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-4 py-5"><Brand /></div>
      <nav className="flex-1 space-y-1 px-3" aria-label="Main">
        {(NAV[user.role] || []).map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) => cx(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition',
              isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
            )}
          >
            <Icon className="h-[18px] w-[18px]" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-slate-200 p-3">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <Avatar name={user.name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-900">{user.name}</p>
            <p className="text-xs text-slate-500">{user.role}</p>
          </div>
          <button onClick={onLogout} className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Sign out" title="Sign out">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Layout({ user, setUser, children }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white lg:block">
        <Sidebar user={user} onLogout={logout} />
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:hidden">
        <Brand />
        <button onClick={() => setOpen(true)} className="rounded-md p-2 text-slate-600 hover:bg-slate-100" aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-4 rounded-md p-2 text-slate-400 hover:bg-slate-100" aria-label="Close menu">
              <X className="h-5 w-5" />
            </button>
            <Sidebar user={user} onLogout={logout} onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
    </div>
  );
}
