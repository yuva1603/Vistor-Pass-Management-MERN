// One screen for both desk tasks: "check in" (approved visitors) and "check out" (visitors inside).
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogIn, LogOut, Search, UserPlus } from 'lucide-react';
import { receptionistAPI } from '../../services/api';
import { Alert, Card, EmptyState, PageHeader, Spinner, StatusBadge, VisitorCell, apiError, fmtClock, fmtTime } from '../ui.jsx';

const MODES = {
  in: {
    status: 'Approved',
    title: 'Check in',
    subtitle: 'Visitors approved for today. Check them in when they arrive.',
    button: 'Check in',
    icon: LogIn,
    done: 'checked in',
    empty: 'No one is waiting to be checked in',
    emptyText: 'Visitors appear here after their host approves the visit.',
  },
  out: {
    status: 'CheckedIn',
    title: 'Check out',
    subtitle: 'Visitors inside the building right now.',
    button: 'Check out',
    icon: LogOut,
    done: 'checked out',
    empty: 'Nobody is inside right now',
    emptyText: 'Checked-in visitors appear here until they leave.',
  },
};

export default function DeskQueue({ mode }) {
  const m = MODES[mode];
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await receptionistAPI.getPendingToday();
      setVisits(data.filter((v) => v.status === m.status));
    } catch (err) {
      setError(apiError(err, 'Could not load visitors.'));
    } finally {
      setLoading(false);
    }
  }, [m.status]);

  useEffect(() => { load(); }, [load]);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return visits;
    return visits.filter((v) => [v.visitor?.name, v.visitor?.phone, v.visitor?.company, v.employeeToVisit?.name].some((x) => x?.toLowerCase().includes(s)));
  }, [visits, q]);

  const act = async (v) => {
    setBusyId(v._id);
    setError('');
    try {
      if (mode === 'in') await receptionistAPI.checkInVisitor(v._id);
      else await receptionistAPI.checkOutVisitor(v._id);
      setSuccess(`${v.visitor?.name} ${m.done} at ${fmtTime(new Date())}.`);
      await load();
    } catch (err) {
      setError(apiError(err, 'That did not work. Please try again.'));
    } finally {
      setBusyId('');
    }
  };

  const Icon = m.icon;
  return (
    <>
      <PageHeader title={m.title} subtitle={m.subtitle} />
      <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>
      <Alert onClose={() => setError('')}>{error}</Alert>

      <Card padded={false}>
        <div className="border-b border-slate-100 p-4">
          <label className="relative block max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" placeholder="Search name, phone, company or host" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search visitors" />
          </label>
        </div>
        {loading ? <Spinner /> : shown.length === 0 ? (
          <EmptyState title={q ? 'No match' : m.empty} action={mode === 'in' && !q ? <Link to="/receptionist/register-visitor" className="btn-secondary"><UserPlus className="h-4 w-4" />Register a visitor</Link> : null}>
            {q ? 'Try a different name or number.' : m.emptyText}
          </EmptyState>
        ) : (
          <ul className="divide-y divide-slate-100">
            {shown.map((v) => (
              <li key={v._id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                <div className="flex-1"><VisitorCell visitor={v.visitor} /></div>
                <div className="text-sm sm:w-52">
                  <p className="font-medium text-slate-800">Meeting {v.employeeToVisit?.name}</p>
                  <p className="truncate text-xs text-slate-500">{v.purpose}</p>
                </div>
                <div className="text-sm text-slate-600 sm:w-36">
                  {mode === 'in' ? <>Expected {fmtClock(v.expectedArrivalTime)}</> : <>In since {fmtTime(v.checkInTime)}</>}
                </div>
                <div className="hidden sm:block sm:w-28"><StatusBadge status={v.status} /></div>
                <button className={mode === 'in' ? 'btn-success' : 'btn-secondary'} disabled={busyId === v._id} onClick={() => act(v)}>
                  <Icon className="h-4 w-4" />{busyId === v._id ? 'Saving…' : m.button}
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
