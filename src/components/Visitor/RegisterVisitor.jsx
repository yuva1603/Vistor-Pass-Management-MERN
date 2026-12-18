import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, UserPlus } from 'lucide-react';
import { adminAPI, receptionistAPI } from '../../services/api';
import { Alert, Card, Field, PageHeader, apiError } from '../ui.jsx';

const todayISO = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
// About 15 minutes from now, rounded up to the quarter hour, so the default time is never in the past.
const nextSlot = () => {
  const now = new Date();
  const mins = Math.min(Math.ceil((now.getHours() * 60 + now.getMinutes() + 15) / 15) * 15, 23 * 60 + 45);
  return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
};
const blank = () => ({
  visitorName: '', visitorPhone: '', visitorEmail: '', visitorCompany: '',
  employeeId: '', visitDate: todayISO(), arrivalTime: nextSlot(), purpose: '',
});

export default function RegisterVisitor() {
  const [form, setForm] = useState(blank);
  const [employees, setEmployees] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(null);

  useEffect(() => {
    adminAPI.getEmployees().then((r) => setEmployees(r.data)).catch(() => setError('Could not load the list of employees.'));
  }, []);

  const set = (e) => { setForm((f) => ({ ...f, [e.target.name]: e.target.value })); setError(''); };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.visitDate === todayISO() && form.arrivalTime) {
      const [h, m] = form.arrivalTime.split(':').map(Number);
      const now = new Date();
      if (h * 60 + m < now.getHours() * 60 + now.getMinutes()) {
        setError('That arrival time has already passed today. Please pick a later time.');
        return;
      }
    }
    setSaving(true);
    try {
      await receptionistAPI.registerVisitor(form);
      const host = employees.find((x) => x._id === form.employeeId);
      setDone({ name: form.visitorName, host: host?.name });
      setForm(blank());
    } catch (err) {
      setError(apiError(err, 'Could not register the visitor. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  if (done) {
    return (
      <div className="mx-auto max-w-lg">
        <div className="card p-8 text-center">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-7 w-7" />
          </span>
          <h1 className="text-xl font-bold text-slate-900">{done.name} is registered</h1>
          <p className="mt-2 text-sm text-slate-500">
            {done.host ? `${done.host} has been asked to approve the visit.` : 'The host has been asked to approve the visit.'} Once approved, you can check them in from the Today screen.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <button className="btn-primary" onClick={() => setDone(null)}><UserPlus className="h-4 w-4" />Register another</button>
            <Link to="/receptionist/dashboard" className="btn-secondary">Back to Today</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Register a visitor" subtitle="The host employee will be asked to approve the visit." />
      <Alert onClose={() => setError('')}>{error}</Alert>
      <form onSubmit={submit} className="space-y-6">
        <Card title="Visitor">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name"><input className="input" name="visitorName" required value={form.visitorName} onChange={set} placeholder="e.g. Suresh Babu" autoFocus /></Field>
            <Field label="Mobile number"><input className="input" name="visitorPhone" required inputMode="tel" pattern="[0-9+\- ]{8,15}" title="8 to 15 digits" value={form.visitorPhone} onChange={set} placeholder="98765 43210" /></Field>
            <Field label="Email"><input className="input" name="visitorEmail" type="email" required value={form.visitorEmail} onChange={set} placeholder="name@company.com" /></Field>
            <Field label="Company" hint="Optional"><input className="input" name="visitorCompany" value={form.visitorCompany} onChange={set} placeholder="e.g. ABC Software" /></Field>
          </div>
        </Card>

        <Card title="Visit">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Meeting with" className="sm:col-span-2">
              <select className="input" name="employeeId" required value={form.employeeId} onChange={set}>
                <option value="">Choose an employee…</option>
                {employees.map((x) => <option key={x._id} value={x._id}>{x.name}, {x.department}</option>)}
              </select>
            </Field>
            <Field label="Date"><input className="input" type="date" name="visitDate" required min={todayISO()} value={form.visitDate} onChange={set} /></Field>
            <Field label="Expected arrival"><input className="input" type="time" name="arrivalTime" required value={form.arrivalTime} onChange={set} /></Field>
            <Field label="Purpose of visit" className="sm:col-span-2">
              <input className="input" name="purpose" required maxLength={120} value={form.purpose} onChange={set} placeholder="e.g. Project meeting, interview, delivery" />
            </Field>
          </div>
        </Card>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Link to="/receptionist/dashboard" className="btn-secondary">Cancel</Link>
          <button type="submit" className="btn-primary" disabled={saving}><UserPlus className="h-4 w-4" />{saving ? 'Registering…' : 'Register visitor'}</button>
        </div>
      </form>
    </div>
  );
}
