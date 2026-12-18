import React, { useCallback, useEffect, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { reportsAPI } from '../../services/api';
import { Alert, Card, Field, PageHeader, STATUS_OPTIONS, apiError } from '../ui.jsx';
import VisitTable from '../VisitTable.jsx';

const EMPTY = { visitorName: '', employeeName: '', visitDate: '', status: '' };

export default function VisitorSearch() {
  const [f, setF] = useState(EMPTY);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (filters) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await reportsAPI.searchVisitors(filters);
      setVisits(data);
    } catch (err) {
      setError(apiError(err, 'Search failed. Please try again.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(EMPTY); }, [load]);
  const set = (e) => setF((x) => ({ ...x, [e.target.name]: e.target.value }));

  return (
    <>
      <PageHeader title="Find a visit" subtitle="Look up any visit by visitor, host, date or status." />
      <Alert onClose={() => setError('')}>{error}</Alert>
      <Card padded={false}>
        <form onSubmit={(e) => { e.preventDefault(); load(f); }} className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_160px_180px_auto]">
          <Field label="Visitor name"><input className="input" name="visitorName" value={f.visitorName} onChange={set} placeholder="e.g. Suresh" /></Field>
          <Field label="Host employee"><input className="input" name="employeeName" value={f.employeeName} onChange={set} placeholder="e.g. Priya" /></Field>
          <Field label="Date"><input className="input" type="date" name="visitDate" value={f.visitDate} onChange={set} /></Field>
          <Field label="Status">
            <select className="input" name="status" value={f.status} onChange={set}>
              {STATUS_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </Field>
          <div className="flex items-end gap-2">
            <button className="btn-primary flex-1 lg:flex-none" type="submit"><Search className="h-4 w-4" />Search</button>
            <button className="btn-ghost" type="button" title="Clear filters" aria-label="Clear filters" onClick={() => { setF(EMPTY); load(EMPTY); }}><RotateCcw className="h-4 w-4" /></button>
          </div>
        </form>
        <div className="border-b border-slate-100 px-5 py-2 text-xs text-slate-500">{loading ? 'Searching…' : `${visits.length} visit${visits.length === 1 ? '' : 's'}`}</div>
        <VisitTable visits={visits} loading={loading} emptyTitle="No visits match" />
      </Card>
    </>
  );
}
