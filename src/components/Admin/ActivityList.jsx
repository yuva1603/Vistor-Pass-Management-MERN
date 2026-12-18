import React from 'react';
import { CheckCircle2, LogIn, LogOut, PlusCircle, XCircle, Ban } from 'lucide-react';
import { cx, fmtDate, fmtTime } from '../ui.jsx';

const ACTIONS = {
  Created: [PlusCircle, 'bg-blue-50 text-blue-600', 'registered'],
  Approved: [CheckCircle2, 'bg-violet-50 text-violet-600', 'approved'],
  Rejected: [XCircle, 'bg-red-50 text-red-600', 'declined'],
  CheckedIn: [LogIn, 'bg-emerald-50 text-emerald-600', 'checked in'],
  CheckedOut: [LogOut, 'bg-slate-100 text-slate-600', 'checked out'],
  Cancelled: [Ban, 'bg-slate-100 text-slate-500', 'cancelled'],
};

export default function ActivityList({ logs }) {
  return (
    <ul className="divide-y divide-slate-100">
      {logs.map((l) => {
        const [Icon, tone, verb] = ACTIONS[l.action] || ACTIONS.Created;
        const visitor = l.visitorRequest?.visitor?.name || 'a visitor';
        return (
          <li key={l._id} className="flex items-start gap-3 px-5 py-3.5">
            <span className={cx('mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full', tone)}><Icon className="h-4 w-4" /></span>
            <div className="min-w-0 flex-1 text-sm">
              <p className="text-slate-700">
                <span className="font-medium text-slate-900">{l.performedBy?.name || 'Someone'}</span> {verb} <span className="font-medium text-slate-900">{visitor}</span>
                {l.visitorRequest?.employeeToVisit?.name && <span className="text-slate-500"> to meet {l.visitorRequest.employeeToVisit.name}</span>}
              </p>
              {l.remarks && !['Approved', 'Declined by host'].includes(l.remarks) && <p className="mt-0.5 truncate text-xs text-slate-500">“{l.remarks}”</p>}
            </div>
            <time className="shrink-0 text-right text-xs text-slate-400">{fmtTime(l.timestamp)}<br />{fmtDate(l.timestamp)}</time>
          </li>
        );
      })}
    </ul>
  );
}
