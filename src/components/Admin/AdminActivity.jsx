import React, { useEffect, useMemo, useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { adminAPI } from '../../services/api';
import { Alert, Card, EmptyState, PageHeader, Spinner, apiError, cx } from '../ui.jsx';
import ActivityList from './ActivityList.jsx';

const FILTERS = [['', 'Everything'], ['Created', 'Registered'], ['Approved', 'Approved'], ['Rejected', 'Declined'], ['CheckedIn', 'Checked in'], ['CheckedOut', 'Checked out']];

export default function AdminActivity() {
  const [logs, setLogs] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminAPI.getActivityHistory().then((r) => setLogs(r.data)).catch((err) => setError(apiError(err, 'Could not load the activity log.'))).finally(() => setLoading(false));
  }, []);
  const shown = useMemo(() => (filter ? logs.filter((l) => l.action === filter) : logs), [logs, filter]);

  return (
    <>
      <PageHeader title="Activity log" subtitle="Who did what, and when. Useful for security audits." />
      <Alert onClose={() => setError('')}>{error}</Alert>
      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map(([k, l]) => (
          <button key={k} onClick={() => setFilter(k)} className={cx('rounded-full border px-3.5 py-1.5 text-sm font-medium transition', filter === k ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300')}>{l}</button>
        ))}
      </div>
      <Card padded={false}>
        {loading ? <Spinner /> : shown.length ? <ActivityList logs={shown} /> : <EmptyState icon={ClipboardList} title="Nothing logged yet" />}
      </Card>
    </>
  );
}
