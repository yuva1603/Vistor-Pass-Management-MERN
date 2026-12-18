import React, { useCallback, useEffect, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { receptionistAPI } from '../../services/api';
import { Alert, Card, Field, PageHeader, STATUS_OPTIONS, apiError } from '../ui.jsx';
import VisitTable from '../VisitTable.jsx';

const EMPTY = { search: '', status: '', dateFrom: '', dateTo: '' };

export default function VisitorHistory() {
  const [f, setF] = useState(EMPTY);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (filters) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await receptionistAPI.getVisitorHistory(filters);
      setVisits(data);
    } catch (err) {
      setError(apiError(err, 'Could not load visit history.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(EMPTY); }, [load]);
  const set = (e) => setF((x) => ({ ...x, [e.target.name]: e.target.value }));

  return (
    <>
      <PageHeader title="Visit history" subtitle="Every registered visit, newest first." />
      <Alert onClose={() => setError('')}>{error}</Alert>
      <Card padded={false}>
        <form onSubmit={(e) => { e.preventDefault(); load(f); }} className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_180px_150px_150px_auto]">
          <Field label="Visitor"><input className="input" name="search" value={f.search} onChange={set} placeholder="Name, phone or email" /></Field>
          <Field label="Status">
            <select className="input" name="status" value={f.status} onChange={set}>
              {STATUS_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </Field>
          <Field label="From"><input className="input" type="date" name="dateFrom" value={f.dateFrom} onChange={set} /></Field>
          <Field label="To"><input className="input" type="date" name="dateTo" value={f.dateTo} onChange={set} /></Field>
          <div className="flex items-end gap-2">
            <button className="btn-primary flex-1 lg:flex-none" type="submit"><Search className="h-4 w-4" />Search</button>
            <button className="btn-ghost" type="button" title="Clear filters" aria-label="Clear filters" onClick={() => { setF(EMPTY); load(EMPTY); }}><RotateCcw className="h-4 w-4" /></button>
          </div>
        </form>
        <VisitTable visits={visits} loading={loading} />
      </Card>
    </>
  );
}
