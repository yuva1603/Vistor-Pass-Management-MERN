// Approve / decline a visit, with an optional note for the front desk.
import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { employeeAPI } from '../../services/api';
import { Field, Modal, apiError, fmtClock, fmtDate } from '../ui.jsx';

export default function DecisionModal({ request, action, onClose, onDone, onError }) {
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => setNote(''), [request, action]);
  if (!request) return null;
  const approve = action === 'approve';

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (approve) await employeeAPI.approveRequest(request._id, note || 'Approved');
      else await employeeAPI.rejectRequest(request._id, note || 'Declined by host');
      onDone(`${request.visitor?.name}'s visit ${approve ? 'approved' : 'declined'}.`);
    } catch (err) {
      onError(apiError(err, 'Could not save your answer. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      title={approve ? 'Approve this visit?' : 'Decline this visit?'}
      onClose={onClose}
      footer={(
        <>
          <button className="btn-secondary" onClick={onClose} type="button">Cancel</button>
          <button className={approve ? 'btn-success' : 'btn-danger'} form="decision" type="submit" disabled={saving}>
            {approve ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
            {saving ? 'Saving…' : approve ? 'Approve' : 'Decline'}
          </button>
        </>
      )}
    >
      <form id="decision" onSubmit={submit} className="space-y-4">
        <div className="rounded-lg bg-slate-50 p-4 text-sm">
          <p className="font-semibold text-slate-900">{request.visitor?.name}{request.visitor?.company ? `, ${request.visitor.company}` : ''}</p>
          <p className="mt-1 text-slate-600">{fmtDate(request.visitDate)} at {fmtClock(request.expectedArrivalTime)}</p>
          <p className="mt-1 text-slate-600">“{request.purpose}”</p>
        </div>
        <Field label={approve ? 'Note for reception (optional)' : 'Reason (optional)'}>
          <textarea className="input" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder={approve ? 'e.g. Send them to meeting room 2' : 'e.g. I am travelling that day, please reschedule'} />
        </Field>
      </form>
    </Modal>
  );
}
