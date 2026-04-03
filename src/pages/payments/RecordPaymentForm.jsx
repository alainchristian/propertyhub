import React, { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Forms';
import { useApp } from '../../store/AppContext';
import { fmtCurrency, fmtDate, today } from '../../utils/helpers';
import { PAYMENT_METHODS } from '../../constants';
import { capitalize } from '../../utils/helpers';

export default function RecordPaymentForm({ data, onSave, onClose }) {
  const { state } = useApp();
  const { payments, settings } = state;

  // data can be { paymentId, leaseId } — load the specific payment if provided
  const payment = data?.paymentId ? payments.find(p => p.id === data.paymentId) : null;

  // If no specific payment, show all pending for this lease
  const leasePending = data?.leaseId
    ? payments.filter(p => p.leaseId === data.leaseId && p.status !== 'paid').sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    : [];

  const [selectedId, setSelectedId] = useState(payment?.id ?? leasePending[0]?.id ?? '');
  const [form, setForm] = useState({
    paidDate: today(),
    method:   'cash',
    notes:    '',
  });
  const [errors, setErrors] = useState({});

  const selectedPayment = payments.find(p => p.id === selectedId);

  const validate = () => {
    const e = {};
    if (!selectedId) e.selectedId = 'Select a payment';
    if (!form.paidDate) e.paidDate = 'Paid date is required';
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    onSave({
      paymentId: selectedId,
      paidDate:  form.paidDate,
      method:    form.method,
      notes:     form.notes,
    });
  };

  const f = k => ({
    value:    form[k],
    onChange: e => { setForm(p => ({ ...p, [k]: e.target.value })); setErrors(p => ({ ...p, [k]: '' })); },
  });

  const allPending = payment ? [payment] : leasePending;

  return (
    <Modal
      title="Record Payment"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave}>Mark as Paid</Button>
        </>
      }
    >
      <div className="space-y-4">
        {allPending.length > 1 && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Select Payment <span className="text-red-500">*</span>
            </label>
            <select
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              value={selectedId}
              onChange={e => setSelectedId(e.target.value)}
            >
              <option value="">Choose a payment…</option>
              {allPending.map(p => (
                <option key={p.id} value={p.id}>
                  {fmtDate(p.dueDate)} — {fmtCurrency(p.amount, settings)}
                </option>
              ))}
            </select>
            {errors.selectedId && <p className="text-red-500 text-xs mt-1">{errors.selectedId}</p>}
          </div>
        )}

        {selectedPayment && (
          <div className="p-3 bg-slate-50 rounded-lg text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Due Date</span>
              <span className="font-medium">{fmtDate(selectedPayment.dueDate)}</span>
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-slate-500">Amount</span>
              <span className="font-semibold text-teal-700">{fmtCurrency(selectedPayment.amount, settings)}</span>
            </div>
          </div>
        )}

        <Input label="Date Paid" type="date" required error={errors.paidDate} {...f('paidDate')} />

        <Select label="Payment Method" {...f('method')}>
          {PAYMENT_METHODS.map(m => (
            <option key={m} value={m}>{capitalize(m)}</option>
          ))}
        </Select>

        <Input label="Notes (optional)" {...f('notes')} />
      </div>
    </Modal>
  );
}
