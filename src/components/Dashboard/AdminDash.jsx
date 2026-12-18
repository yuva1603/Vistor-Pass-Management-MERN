import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, ClipboardList, Clock, DoorOpen, FileBarChart, Search, Users } from 'lucide-react';
import { adminAPI } from '../../services/api';
import { Alert, Card, EmptyState, PageHeader, Spinner, StatCard, apiError } from '../ui.jsx';
import ActivityList from '../Admin/ActivityList.jsx';

export default function AdminDash() {
  const [stats, setStats] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([adminAPI.getDashboard(), adminAPI.getActivityHistory()])
      .then(([d, a]) => { setStats(d.data); setLogs(a.data.slice(0, 8)); })
      .catch((err) => setError(apiError(err, 'Could not load the overview.')))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHeader title="Overview" subtitle="How the front desk is doing today." actions={<Link to="/reports" className="btn-secondary"><FileBarChart className="h-4 w-4" />Open reports</Link>} />
      <Alert onClose={() => setError('')}>{error}</Alert>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Visits today" value={stats?.todayVisitors} icon={CalendarClock} tone="blue" />
        <StatCard label="Inside now" value={stats?.currentlyInside} icon={DoorOpen} tone="green" />
        <StatCard label="Waiting for approval" value={stats?.pendingRequests} icon={Clock} tone="amber" />
        <StatCard label="Employees" value={stats?.totalEmployees} icon={Users} tone="violet" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Latest activity" actions={<Link to="/admin/activity" className="text-sm font-medium text-blue-600 hover:text-blue-700">View all</Link>} padded={false}>
          {loading ? <Spinner /> : logs.length ? <ActivityList logs={logs} /> : <EmptyState icon={ClipboardList} title="No activity yet" />}
        </Card>
        <Card title="Quick actions">
          <div className="space-y-2">
            {[
              ['/admin/team', Users, 'Add staff or employees', 'Give reception and hosts access'],
              ['/search', Search, 'Find a visit', 'Look up any visitor or host'],
              ['/reports', FileBarChart, 'Download a report', 'Today, this week or any dates'],
            ].map(([to, Icon, t, d]) => (
              <Link key={to} to={to} className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 transition hover:border-blue-300 hover:bg-blue-50/40">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600"><Icon className="h-4 w-4" /></span>
                <span><span className="block text-sm font-medium text-slate-900">{t}</span><span className="block text-xs text-slate-500">{d}</span></span>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
