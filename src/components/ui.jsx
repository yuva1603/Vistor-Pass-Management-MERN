// Shared building blocks for every screen: one look, one set of behaviours.
import React, { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Inbox, Loader2, X } from 'lucide-react';

export const cx = (...c) => c.filter(Boolean).join(' ');

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, subtitle, actions, children, className, padded = true }) {
  return (
    <section className={cx('card', className)}>
      {(title || actions) && (
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            {title && <h2 className="text-base font-semibold text-slate-900">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
          </div>
          {actions}
        </div>
      )}
      <div className={padded ? 'p-5' : ''}>{children}</div>
    </section>
  );
}

const tones = {
  blue: 'bg-blue-50 text-blue-600',
  green: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  slate: 'bg-slate-100 text-slate-600',
  violet: 'bg-violet-50 text-violet-600',
};

export function StatCard({ label, value, icon: Icon, tone = 'blue', hint, onClick }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      onClick={onClick}
      className={cx('card flex items-start gap-4 p-5 text-left', onClick && 'transition hover:border-blue-300 hover:shadow')}
    >
      {Icon && (
        <span className={cx('flex h-11 w-11 shrink-0 items-center justify-center rounded-lg', tones[tone])}>
          <Icon className="h-5 w-5" />
        </span>
      )}
      <span>
        <span className="block text-sm font-medium text-slate-500">{label}</span>
        <span className="mt-1 block text-3xl font-bold tracking-tight text-slate-900">{value ?? '–'}</span>
        {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
      </span>
    </Tag>
  );
}

const statusStyle = {
  Pending: ['bg-amber-50 text-amber-700 ring-amber-200', 'Waiting for approval'],
  Approved: ['bg-blue-50 text-blue-700 ring-blue-200', 'Approved'],
  CheckedIn: ['bg-emerald-50 text-emerald-700 ring-emerald-200', 'Inside'],
  CheckedOut: ['bg-slate-100 text-slate-600 ring-slate-200', 'Left'],
  Rejected: ['bg-red-50 text-red-700 ring-red-200', 'Rejected'],
  Cancelled: ['bg-slate-100 text-slate-500 ring-slate-200', 'Cancelled'],
  Registered: ['bg-slate-100 text-slate-600 ring-slate-200', 'Registered'],
};

export function StatusBadge({ status }) {
  const [cls, text] = statusStyle[status] || ['bg-slate-100 text-slate-600 ring-slate-200', status];
  return (
    <span className={cx('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset', cls)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {text}
    </span>
  );
}

export const STATUS_OPTIONS = [
  ['', 'All statuses'],
  ['Pending', 'Waiting for approval'],
  ['Approved', 'Approved'],
  ['CheckedIn', 'Inside'],
  ['CheckedOut', 'Left'],
  ['Rejected', 'Rejected'],
];

export function Alert({ type = 'error', children, onClose }) {
  if (!children) return null;
  const ok = type === 'success';
  const Icon = ok ? CheckCircle2 : AlertCircle;
  return (
    <div
      role={ok ? 'status' : 'alert'}
      className={cx(
        'mb-5 flex items-start gap-3 rounded-lg border px-4 py-3 text-sm',
        ok ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-800',
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span className="flex-1">{children}</span>
      {onClose && (
        <button onClick={onClose} aria-label="Dismiss" className="opacity-60 hover:opacity-100">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500">
      <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
      {label}
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, children, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <Icon className="h-6 w-6" />
      </span>
      <p className="font-semibold text-slate-800">{title}</p>
      {children && <p className="mt-1 max-w-sm text-sm text-slate-500">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Modal({ open, title, onClose, children, footer, wide }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={cx('max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-xl sm:rounded-2xl', wide ? 'sm:max-w-3xl' : 'sm:max-w-lg')}
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="px-5 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}

export function Field({ label, hint, children, className }) {
  return (
    <label className={cx('block', className)}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function Avatar({ name = '?', size = 'md' }) {
  const initials = name.split(' ').map((p) => p[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
  return (
    <span className={cx('flex shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700', size === 'sm' ? 'h-8 w-8 text-xs' : 'h-10 w-10 text-sm')}>
      {initials}
    </span>
  );
}

// Visitor name + company/phone, used in every table.
export function VisitorCell({ visitor }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar name={visitor?.name} size="sm" />
      <div className="min-w-0">
        <p className="truncate font-medium text-slate-900">{visitor?.name || 'Unknown'}</p>
        <p className="truncate text-xs text-slate-500">{visitor?.company || visitor?.phone || visitor?.email}</p>
      </div>
    </div>
  );
}

export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '–');
export const fmtTime = (d) => (d ? new Date(d).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) : '–');
export const fmtClock = (hhmm) => {
  if (!hhmm) return '–';
  const [h, m] = hhmm.split(':').map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
};
export const apiError = (err, fallback) => err?.response?.data?.message || fallback;
