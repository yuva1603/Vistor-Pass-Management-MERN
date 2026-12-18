import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, DoorOpen, LogIn, LogOut, UserCheck, UserPlus, Users } from 'lucide-react';
import { receptionistAPI } from '../../services/api';
import {
  Alert, Card, EmptyState, PageHeader, Spinner, StatCard, StatusBadge, VisitorCell, apiError, fmtClock,
} from '../ui.jsx';

export default function ReceptionistDash() {
  const [stats, setStats] = useState(null);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = useCallback(async () => {
    try {
      const [s, v] = await Promise.all([receptionistAPI.getDashboard(), receptionistAPI.getPendingToday()]);
      setStats(s.data);
      setVisits(v.data);
    } catch (err) {
      setError(apiError(err, 'Could not load today’s visits.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const act = async (visit, kind) => {
    setBusyId(visit._id);
    setError('');
    try {
      if (kind === 'in') await receptionistAPI.checkInVisitor(visit._id);
      else await receptionistAPI.checkOutVisitor(visit._id);
      setSuccess(`${visit.visitor?.name} ${kind === 'in' ? 'checked in' : 'checked out'}.`);
      await load();
    } catch (err) {
      setError(apiError(err, 'That did not work. Please try again.'));
    } finally {
      setBusyId('');
    }
  };

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <>
      <PageHeader
        title="Today at the front desk"
        subtitle={today}
        actions={<Link to="/receptionist/register-visitor" className="btn-primary"><UserPlus className="h-4 w-4" />Register visitor</Link>}
      />

      <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>
      <Alert onClose={() => setError('')}>{error}</Alert>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Expected today" value={stats?.todayVisitors} icon={Users} tone="blue" />
        <StatCard label="Inside now" value={stats?.currentlyInside} icon={DoorOpen} tone="green" />
        <StatCard label="Ready to check in" value={stats?.approvedPendingCheckIn} icon={UserCheck} tone="violet" />
        <StatCard label="Waiting for approval" value={stats?.pendingApprovals} icon={Clock} tone="amber" />
      </div>

      <Card title="Today’s visitors" subtitle="Check people in when they arrive and out when they leave." padded={false}>
        {loading ? <Spinner /> : visits.length === 0 ? (
          <EmptyState title="No visitors expected right now" action={<Link to="/receptionist/register-visitor" className="btn-secondary"><UserPlus className="h-4 w-4" />Register a visitor</Link>}>
            Everyone for today has been checked out, or no visits are booked yet.
          </EmptyState>
        ) : (
          <ul className="divide-y divide-slate-100">
            {visits.map((v) => (
              <li key={v._id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                <div className="flex-1"><VisitorCell visitor={v.visitor} /></div>
                <div className="text-sm text-slate-600 sm:w-48">
                  <p className="font-medium text-slate-800">{v.employeeToVisit?.name}</p>
                  <p className="text-xs text-slate-500">{v.employeeToVisit?.department}</p>
                </div>
                <div className="text-sm text-slate-600 sm:w-20">{fmtClock(v.expectedArrivalTime)}</div>
                <div className="sm:w-44"><StatusBadge status={v.status} /></div>
                <div className="sm:w-32 sm:text-right">
                  {v.status === 'Approved' && (
                    <button className="btn-success btn-sm w-full sm:w-auto" disabled={busyId === v._id} onClick={() => act(v, 'in')}>
                      <LogIn className="h-3.5 w-3.5" />Check in
                    </button>
                  )}
                  {v.status === 'CheckedIn' && (
                    <button className="btn-secondary btn-sm w-full sm:w-auto" disabled={busyId === v._id} onClick={() => act(v, 'out')}>
                      <LogOut className="h-3.5 w-3.5" />Check out
                    </button>
                  )}
                  {v.status === 'Pending' && <span className="text-xs text-slate-400">Host must approve</span>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
