import React from 'react';
import { Check, Mail, Phone, X } from 'lucide-react';
import { StatusBadge, VisitorCell, fmtClock, fmtDate } from '../ui.jsx';

export default function RequestCard({ r, onApprove, onDecline }) {
  return (
    <li className="flex flex-col gap-4 px-5 py-4 lg:flex-row lg:items-center">
      <div className="flex-1 space-y-2">
        <div className="flex items-start justify-between gap-3">
          <VisitorCell visitor={r.visitor} />
          <span className="lg:hidden"><StatusBadge status={r.status} /></span>
        </div>
        <p className="text-sm text-slate-700">“{r.purpose}”</p>
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
          <span>{fmtDate(r.visitDate)}, {fmtClock(r.expectedArrivalTime)}</span>
          {r.visitor?.phone && <span className="inline-flex items-center gap-1"><Phone className="h-3 w-3" />{r.visitor.phone}</span>}
          {r.visitor?.email && <span className="inline-flex items-center gap-1"><Mail className="h-3 w-3" />{r.visitor.email}</span>}
        </p>
        {r.remarks && r.status !== 'Pending' && <p className="text-xs text-slate-500">Note: {r.remarks}</p>}
      </div>
      {r.status === 'Pending' && onApprove ? (
        <div className="flex gap-2">
          <button className="btn-secondary flex-1 lg:flex-none" onClick={() => onDecline(r)}><X className="h-4 w-4" />Decline</button>
          <button className="btn-success flex-1 lg:flex-none" onClick={() => onApprove(r)}><Check className="h-4 w-4" />Approve</button>
        </div>
      ) : (
        <span className="hidden lg:block"><StatusBadge status={r.status} /></span>
      )}
    </li>
  );
}
