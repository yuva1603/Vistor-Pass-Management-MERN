import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Clock, DoorOpen, Download, LogOut, Users, XCircle } from 'lucide-react';
import { reportsAPI } from '../../services/api';
import { Alert, Card, Field, PageHeader, StatCard, apiError, cx, fmtClock, fmtDate, fmtTime } from '../ui.jsx';
import VisitTable from '../VisitTable.jsx';

const TABS = [['today', 'Today'], ['week', 'This week'], ['custom', 'Custom dates']];

function toCsv(records) {
  const head = ['Visitor', 'Phone', 'Company', 'Host', 'Department', 'Date', 'Expected', 'Checked in', 'Checked out', 'Purpose', 'Status'];
  const rows = records.map((r) => [
    r.visitor?.name, r.visitor?.phone, r.visitor?.company, r.employeeToVisit?.name, r.employeeToVisit?.department,
    fmtDate(r.visitDate), fmtClock(r.expectedArrivalTime), r.checkInTime ? fmtTime(r.checkInTime) : '', r.checkOutTime ? fmtTime(r.checkOutTime) : '',
    r.purpose, r.status,
  ]);
  return [head, ...rows].map((row) => row.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
}

export default function VisitorReports() {
  const [tab, setTab] = useState('today');
  const [range, setRange] = useState({ start: '', end: '' });
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (which, r) => {
    setLoading(true);
    setError('');
    try {
      const res = which === 'today' ? await reportsAPI.getTodayReport()
        : which === 'week' ? await reportsAPI.getThisWeekReport()
          : await reportsAPI.getCustomRangeReport(r.start, r.end);
      setReport(res.data);
    } catch (err) {
      setError(apiError(err, 'Could not load the report.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab !== 'custom') load(tab);
    else { setReport(null); setLoading(false); }
  }, [tab, load]);

  const download = () => {
    const blob = new Blob(['\ufeff' + toCsv(report.records)], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `visitor-report-${tab}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const s = report?.stats || {};
  return (
    <>
      <PageHeader
        title="Reports"
        subtitle={report?.dateRange ? `Showing ${report.dateRange}` : 'Visitor numbers for any period.'}
        actions={report?.records?.length ? <button className="btn-secondary" onClick={download}><Download className="h-4 w-4" />Download CSV</button> : null}
      />

      <div className="mb-5 inline-flex rounded-lg border border-slate-200 bg-white p-1" role="tablist">
        {TABS.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={cx('rounded-md px-4 py-1.5 text-sm font-medium transition', tab === k ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900')}>
            {l}
          </button>
        ))}
      </div>

      {tab === 'custom' && (
        <form onSubmit={(e) => { e.preventDefault(); load('custom', range); }} className="card mb-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-end">
          <Field label="From"><input className="input" type="date" required value={range.start} onChange={(e) => setRange((r) => ({ ...r, start: e.target.value }))} /></Field>
          <Field label="To"><input className="input" type="date" required min={range.start} value={range.end} onChange={(e) => setRange((r) => ({ ...r, end: e.target.value }))} /></Field>
          <button className="btn-primary" type="submit">Show report</button>
        </form>
      )}

      <Alert onClose={() => setError('')}>{error}</Alert>

      {(report || loading) && (
        <>
          <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
            <StatCard label="Total visits" value={s.total} icon={Users} tone="blue" />
            <StatCard label="Waiting" value={s.pending} icon={Clock} tone="amber" />
            <StatCard label="Approved" value={s.approved} icon={CheckCircle2} tone="violet" />
            <StatCard label="Inside" value={s.checkedIn} icon={DoorOpen} tone="green" />
            <StatCard label="Left" value={s.checkedOut} icon={LogOut} tone="slate" />
            <StatCard label="Declined" value={s.rejected} icon={XCircle} tone="slate" />
          </div>
          <Card title="Visits in this period" padded={false}>
            <VisitTable visits={report?.records || []} loading={loading} emptyTitle="No visits in this period" emptyText="Pick another period to see more." />
          </Card>
        </>
      )}
    </>
  );
}
