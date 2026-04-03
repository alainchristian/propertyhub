import React, { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Forms';
import { useApp } from '../../store/AppContext';
import { fmtCurrency, fmtDate, today } from '../../utils/helpers';
import { PAYMENT_METHODS } from '../../constants';

export default function BulkMarkPaidForm({ data, onSave, onClose }) {
  const { state } = useApp();
  const { payments, settings } = state;

  const paymentIds  = data?.paymentIds ?? [];
  const pending     = payments.filter(p => paymentIds.includes(p.id) && p.status !== 'paid');
  const totalAmount = pending.reduce((s, p) => s + p.amount, 0);

  const [selected, setSelected] = useState(new Set(pending.map(p => p.id)));
  const [form, setForm] = useState({ paidDate: today(), method: 'cash' });
  const [errors, setErrors] = useState({});

  const toggleAll = () => {
    setSelected(selected.size === pending.length ? new Set() : new Set(pending.map(p => p.id)));
  };

  const toggle = id => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };

  const validate = () => {
    const e = {};
    if (selected.size === 0) e.selected = 'Select at least one payment';
    if (!form.paidDate) e.paidDate = 'Paid date is required';
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    onSave({ paymentIds: [...selected], paidDate: form.paidDate, method: form.method });
  };

  const f = k => ({
    value:    form[k],
    onChange: e => { setForm(p => ({ ...p, [k]: e.target.value })); setErrors(p => ({ ...p, [k]: '' })); },
  });

  return (
    <Modal
      title={`Bulk Mark Paid (${pending.length} payments)`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave}>Mark {selected.size} as Paid</Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Input label="Date Paid" type="date" required error={errors.paidDate} {...f('paidDate')} />
          <Select label="Payment Method" {...f('method')}>
            {PAYMENT_METHODS.map(m => (
              <option key={m} value={m}>{m.charAt(0).toUpperCase() + m.slice(1).replace(/-/g, ' ')}</option>
            ))}
          </Select>
        </div>

        {errors.selected && <p className="text-red-500 text-xs">{errors.selected}</p>}

        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-2 bg-slate-50 border-b border-slate-200">
            <input type="checkbox" checked={selected.size === pending.length} onChange={toggleAll}
              className="rounded border-slate-300 text-teal-600 focus:ring-teal-500" />
            <span className="text-xs font-medium text-slate-600 uppercase tracking-wide">
              {selected.size} of {pending.length} selected — {fmtCurrency(
                payments.filter(p => selected.has(p.id)).reduce((s, p) => s + p.amount, 0),
                settings
              )}
            </span>
          </div>
          <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
            {pending.map(p => (
              <label key={p.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selected.has(p.id)}
                  onChange={() => toggle(p.id)}
                  className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                <span className="flex-1 text-sm text-slate-700">{fmtDate(p.dueDate)}</span>
                <span className="text-sm font-medium text-slate-900">{fmtCurrency(p.amount, settings)}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
