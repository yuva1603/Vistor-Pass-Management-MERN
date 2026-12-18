// Visits list: a table on desktop, stacked cards on phones.
import React from 'react';
import { CalendarSearch } from 'lucide-react';
import { EmptyState, Spinner, StatusBadge, VisitorCell, fmtClock, fmtDate, fmtTime } from './ui.jsx';

export default function VisitTable({ visits, loading, emptyTitle = 'No visits found', emptyText = 'Try changing the filters.' }) {
  if (loading) return <Spinner />;
  if (!visits.length) return <EmptyState icon={CalendarSearch} title={emptyTitle}>{emptyText}</EmptyState>;
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50">
            <tr>
              <th className="th">Visitor</th>
              <th className="th">Host</th>
              <th className="th">Date</th>
              <th className="th">In / out</th>
              <th className="th">Purpose</th>
              <th className="th">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {visits.map((v) => (
              <tr key={v._id} className="hover:bg-slate-50/60">
                <td className="td"><VisitorCell visitor={v.visitor} /></td>
                <td className="td">
                  <p className="font-medium text-slate-800">{v.employeeToVisit?.name || '–'}</p>
                  <p className="text-xs text-slate-500">{v.employeeToVisit?.department}</p>
                </td>
                <td className="td whitespace-nowrap">
                  <p>{fmtDate(v.visitDate)}</p>
                  <p className="text-xs text-slate-500">Expected {fmtClock(v.expectedArrivalTime)}</p>
                </td>
                <td className="td whitespace-nowrap text-xs text-slate-600">
                  {v.checkInTime ? fmtTime(v.checkInTime) : '–'} <span className="text-slate-300">→</span> {v.checkOutTime ? fmtTime(v.checkOutTime) : '–'}
                </td>
                <td className="td max-w-[220px]"><p className="truncate" title={v.purpose}>{v.purpose}</p></td>
                <td className="td"><StatusBadge status={v.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="divide-y divide-slate-100 md:hidden">
        {visits.map((v) => (
          <li key={v._id} className="space-y-2 px-4 py-4">
            <div className="flex items-start justify-between gap-3">
              <VisitorCell visitor={v.visitor} />
              <StatusBadge status={v.status} />
            </div>
            <p className="text-sm text-slate-600">
              Meeting <span className="font-medium text-slate-800">{v.employeeToVisit?.name || '–'}</span> · {fmtDate(v.visitDate)}, {fmtClock(v.expectedArrivalTime)}
            </p>
            <p className="text-xs text-slate-500">{v.purpose}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
