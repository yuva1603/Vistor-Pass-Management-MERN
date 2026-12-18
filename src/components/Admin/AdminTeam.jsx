import React, { useCallback, useEffect, useState } from 'react';
import { Briefcase, Lock, Trash2, UserPlus } from 'lucide-react';
import { adminAPI } from '../../services/api';
import { Alert, Avatar, Card, EmptyState, Field, Modal, PageHeader, Spinner, apiError, cx } from '../ui.jsx';

const DEMO = ['admin@test.com', 'receptionist@test.com', 'employee@test.com'];
const ROLE_TONE = { Admin: 'bg-violet-50 text-violet-700', Receptionist: 'bg-blue-50 text-blue-700', Employee: 'bg-slate-100 text-slate-700' };
const NEW_USER = { name: '', email: '', password: '', role: 'Receptionist', department: '', designation: '', phone: '' };
const NEW_EMP = { name: '', email: '', department: '', designation: '', phone: '' };

export default function AdminTeam() {
  const [users, setUsers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState('');
  const [userForm, setUserForm] = useState(NEW_USER);
  const [empForm, setEmpForm] = useState(NEW_EMP);
  const [toDelete, setToDelete] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const me = JSON.parse(localStorage.getItem('user') || '{}');

  const load = useCallback(async () => {
    try {
      const [u, e] = await Promise.all([adminAPI.getUsers(), adminAPI.getEmployees()]);
      setUsers(u.data);
      setEmployees(e.data);
    } catch (err) {
      setError(apiError(err, 'Could not load the team.'));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const save = async (fn, msg) => {
    setSaving(true);
    setError('');
    try {
      await fn();
      setSuccess(msg);
      setModal('');
      setToDelete(null);
      await load();
    } catch (err) {
      setError(apiError(err, 'That did not work. Please try again.'));
      setModal('');
      setToDelete(null);
    } finally {
      setSaving(false);
    }
  };

  const setU = (e) => setUserForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const setE = (e) => setEmpForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  return (
    <>
      <PageHeader
        title="Team & access"
        subtitle="Who can sign in, and which employees visitors can meet."
        actions={(
          <>
            <button className="btn-secondary" onClick={() => { setEmpForm(NEW_EMP); setModal('emp'); }}><Briefcase className="h-4 w-4" />Add employee</button>
            <button className="btn-primary" onClick={() => { setUserForm(NEW_USER); setModal('user'); }}><UserPlus className="h-4 w-4" />Add login</button>
          </>
        )}
      />
      <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>
      <Alert onClose={() => setError('')}>{error}</Alert>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="People who can sign in" subtitle={`${users.length} accounts`} padded={false}>
          {loading ? <Spinner /> : (
            <ul className="divide-y divide-slate-100">
              {users.map((u) => {
                const locked = DEMO.includes(u.email) || u._id === me._id;
                return (
                  <li key={u._id} className="flex items-center gap-3 px-5 py-3">
                    <Avatar name={u.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">{u.name}</p>
                      <p className="truncate text-xs text-slate-500">{u.email}</p>
                    </div>
                    <span className={cx('rounded-full px-2.5 py-1 text-xs font-medium', ROLE_TONE[u.role])}>{u.role}</span>
                    {locked ? (
                      <span className="p-2 text-slate-300" title={u._id === me._id ? 'This is you' : 'Demo account, kept for the live demo'}><Lock className="h-4 w-4" /></span>
                    ) : (
                      <button className="rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600" onClick={() => setToDelete(u)} aria-label={`Remove ${u.name}`}><Trash2 className="h-4 w-4" /></button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card title="Employees visitors can meet" subtitle={`${employees.length} people`} padded={false}>
          {loading ? <Spinner /> : employees.length === 0 ? <EmptyState title="No employees yet" /> : (
            <ul className="divide-y divide-slate-100">
              {employees.map((x) => (
                <li key={x._id} className="flex items-center gap-3 px-5 py-3">
                  <Avatar name={x.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{x.name}</p>
                    <p className="truncate text-xs text-slate-500">{x.designation} · {x.department}</p>
                  </div>
                  <span className="hidden text-xs text-slate-500 sm:block">{x.phone}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Modal
        open={modal === 'user'}
        title="Add a login"
        onClose={() => setModal('')}
        footer={<><button className="btn-secondary" onClick={() => setModal('')}>Cancel</button><button className="btn-primary" form="userForm" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Create login'}</button></>}
      >
        <form id="userForm" className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); save(() => adminAPI.createUser(userForm), `${userForm.name} can now sign in.`); }}>
          <Field label="Full name" className="sm:col-span-2"><input className="input" name="name" required value={userForm.name} onChange={setU} /></Field>
          <Field label="Email"><input className="input" type="email" name="email" required value={userForm.email} onChange={setU} /></Field>
          <Field label="Temporary password" hint="At least 8 characters"><input className="input" type="password" name="password" minLength={8} required value={userForm.password} onChange={setU} autoComplete="new-password" /></Field>
          <Field label="Role" className="sm:col-span-2">
            <select className="input" name="role" value={userForm.role} onChange={setU}>
              <option value="Receptionist">Receptionist (front desk)</option>
              <option value="Employee">Employee (meets visitors)</option>
              <option value="Admin">Admin (full access)</option>
            </select>
          </Field>
          {userForm.role === 'Employee' && (
            <>
              <Field label="Department"><input className="input" name="department" value={userForm.department} onChange={setU} placeholder="e.g. Finance" /></Field>
              <Field label="Job title"><input className="input" name="designation" value={userForm.designation} onChange={setU} placeholder="e.g. Accountant" /></Field>
              <Field label="Phone" className="sm:col-span-2"><input className="input" name="phone" value={userForm.phone} onChange={setU} /></Field>
            </>
          )}
        </form>
      </Modal>

      <Modal
        open={modal === 'emp'}
        title="Add an employee"
        onClose={() => setModal('')}
        footer={<><button className="btn-secondary" onClick={() => setModal('')}>Cancel</button><button className="btn-primary" form="empForm" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Add employee'}</button></>}
      >
        <p className="mb-4 text-sm text-slate-500">Employees appear in the “Meeting with” list. To let them approve visits themselves, use “Add login” instead.</p>
        <form id="empForm" className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); save(() => adminAPI.createEmployee(empForm), `${empForm.name} added.`); }}>
          <Field label="Full name" className="sm:col-span-2"><input className="input" name="name" required value={empForm.name} onChange={setE} /></Field>
          <Field label="Email"><input className="input" type="email" name="email" required value={empForm.email} onChange={setE} /></Field>
          <Field label="Phone"><input className="input" name="phone" value={empForm.phone} onChange={setE} /></Field>
          <Field label="Department"><input className="input" name="department" required value={empForm.department} onChange={setE} placeholder="e.g. Sales" /></Field>
          <Field label="Job title"><input className="input" name="designation" required value={empForm.designation} onChange={setE} placeholder="e.g. Sales Executive" /></Field>
        </form>
      </Modal>

      <Modal
        open={!!toDelete}
        title="Remove this login?"
        onClose={() => setToDelete(null)}
        footer={<><button className="btn-secondary" onClick={() => setToDelete(null)}>Cancel</button><button className="btn-danger" disabled={saving} onClick={() => save(() => adminAPI.deleteUser(toDelete._id), `${toDelete.name} removed.`)}><Trash2 className="h-4 w-4" />Remove</button></>}
      >
        <p className="text-sm text-slate-600"><span className="font-medium text-slate-900">{toDelete?.name}</span> ({toDelete?.email}) will no longer be able to sign in. Their past visits stay in the history.</p>
      </Modal>
    </>
  );
}
