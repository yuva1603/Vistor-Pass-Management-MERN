import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Clock, PartyPopper, Users } from 'lucide-react';
import { employeeAPI } from '../../services/api';
import { Alert, Card, EmptyState, PageHeader, Spinner, StatCard, apiError } from '../ui.jsx';
import DecisionModal from '../Requests/DecisionModal.jsx';
import RequestCard from '../Requests/RequestCard.jsx';

export default function EmployeeDash() {
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [decision, setDecision] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const me = JSON.parse(localStorage.getItem('user') || '{}');

  const load = useCallback(async () => {
    try {
      const [s, p] = await Promise.all([employeeAPI.getDashboardStats(), employeeAPI.getPendingRequests()]);
      setStats(s.data);
      setPending(p.data);
    } catch (err) {
      setError(apiError(err, 'Could not load your visitors.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <>
      <PageHeader title={`Hello, ${me.name?.split(' ')[0] || 'there'}`} subtitle="Visitors who want to meet you. Approve them so reception can let them in." />
      <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>
      <Alert onClose={() => setError('')}>{error}</Alert>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Waiting for you" value={stats?.pendingCount} icon={Clock} tone="amber" />
        <StatCard label="Approved today" value={stats?.approvedTodayCount} icon={CalendarCheck} tone="green" />
        <StatCard label="All my visitors" value={stats?.totalCount} icon={Users} tone="blue" />
      </div>

      <Card title="Needs your answer" actions={<Link to="/employee/pending-requests" className="text-sm font-medium text-blue-600 hover:text-blue-700">See all requests</Link>} padded={false}>
        {loading ? <Spinner /> : pending.length === 0 ? (
          <EmptyState icon={PartyPopper} title="You’re all caught up">New visit requests will show up here.</EmptyState>
        ) : (
          <ul className="divide-y divide-slate-100">
            {pending.map((r) => (
              <RequestCard key={r._id} r={r} onApprove={(x) => setDecision({ r: x, a: 'approve' })} onDecline={(x) => setDecision({ r: x, a: 'reject' })} />
            ))}
          </ul>
        )}
      </Card>

      {decision && (
        <DecisionModal
          request={decision.r}
          action={decision.a}
          onClose={() => setDecision(null)}
          onError={(m) => { setDecision(null); setError(m); }}
          onDone={(m) => { setDecision(null); setSuccess(m); load(); }}
        />
      )}
    </>
  );
}
