import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { employeeAPI } from '../../services/api';
import { Alert, Card, EmptyState, PageHeader, Spinner, apiError, cx } from '../ui.jsx';
import DecisionModal from './DecisionModal.jsx';
import RequestCard from './RequestCard.jsx';

const FILTERS = [['Pending', 'Waiting'], ['Approved', 'Approved'], ['done', 'Visited'], ['Rejected', 'Declined'], ['all', 'All']];

export default function PendingRequests() {
  const [all, setAll] = useState([]);
  const [filter, setFilter] = useState('Pending');
  const [loading, setLoading] = useState(true);
  const [decision, setDecision] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await employeeAPI.getAllRequests();
      setAll(data);
    } catch (err) {
      setError(apiError(err, 'Could not load your requests.'));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const count = (k) => (k === 'all' ? all.length : k === 'done' ? all.filter((r) => ['CheckedIn', 'CheckedOut'].includes(r.status)).length : all.filter((r) => r.status === k).length);
  const shown = useMemo(() => (filter === 'all' ? all : filter === 'done' ? all.filter((r) => ['CheckedIn', 'CheckedOut'].includes(r.status)) : all.filter((r) => r.status === filter)), [all, filter]);

  return (
    <>
      <PageHeader title="All visit requests" subtitle="Everything that has been booked to meet you." />
      <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>
      <Alert onClose={() => setError('')}>{error}</Alert>

      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map(([k, l]) => (
          <button key={k} onClick={() => setFilter(k)} className={cx('rounded-full border px-3.5 py-1.5 text-sm font-medium transition', filter === k ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300')}>
            {l} <span className={filter === k ? 'text-blue-100' : 'text-slate-400'}>{count(k)}</span>
          </button>
        ))}
      </div>

      <Card padded={false}>
        {loading ? <Spinner /> : shown.length === 0 ? (
          <EmptyState icon={ClipboardList} title="Nothing here">No requests with this status.</EmptyState>
        ) : (
          <ul className="divide-y divide-slate-100">
            {shown.map((r) => (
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
