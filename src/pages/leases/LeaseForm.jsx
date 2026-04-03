import React, { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Forms';
import { useApp } from '../../store/AppContext';
import { capitalize } from '../../utils/helpers';

export default function LeaseForm({ data, onSave, onClose }) {
  const { state } = useApp();
  const { tenants, units, properties, leases } = state;
  const isEdit = !!data?.id;

  // Pre-filter units that are either vacant or already belong to this lease
  const availableUnits = units.filter(u =>
    u.status === 'vacant' || u.id === data?.unitId
  );

  const [form, setForm] = useState({
    tenantId:         data?.tenantId         ?? '',
    unitId:           data?.unitId           ?? (data?.unitId ?? ''),
    startDate:        data?.startDate        ?? '',
    endDate:          data?.endDate          ?? '',
    monthlyRent:      data?.monthlyRent      ?? '',
    depositAmount:    data?.depositAmount    ?? '',
    paymentDayOfMonth: data?.paymentDayOfMonth ?? 1,
    status:           data?.status           ?? 'active',
    notes:            data?.notes            ?? '',
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.tenantId)       e.tenantId   = 'Tenant is required';
    if (!form.unitId)         e.unitId     = 'Unit is required';
    if (!form.startDate)      e.startDate  = 'Start date is required';
    if (!form.endDate)        e.endDate    = 'End date is required';
    if (form.startDate && form.endDate && form.endDate <= form.startDate)
      e.endDate = 'End date must be after start date';
    if (!form.monthlyRent || Number(form.monthlyRent) <= 0)
      e.monthlyRent = 'Monthly rent is required';
    const day = Number(form.paymentDayOfMonth);
    if (!day || day < 1 || day > 28)
      e.paymentDayOfMonth = 'Must be between 1 and 28';

    // Overlap check: no two active leases on the same unit
    if (!isEdit && form.unitId && form.startDate && form.endDate) {
      const conflict = leases.find(l =>
        l.unitId === form.unitId
        && l.status === 'active'
        && l.id !== data?.id
        && l.startDate < form.endDate
        && l.endDate > form.startDate
      );
      if (conflict) e.unitId = 'Unit already has an active lease for this period';
    }

    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    onSave({
      ...data,
      ...form,
      monthlyRent:       Number(form.monthlyRent),
      depositAmount:     Number(form.depositAmount) || 0,
      paymentDayOfMonth: Number(form.paymentDayOfMonth),
    });
  };

  const f = k => ({
    value:    form[k],
    onChange: e => { setForm(p => ({ ...p, [k]: e.target.value })); setErrors(p => ({ ...p, [k]: '' })); },
  });

  // Group units by property for the select
  const unitsByProperty = availableUnits.reduce((acc, u) => {
    const prop = properties.find(p => p.id === u.propertyId);
    const key  = prop?.name ?? 'Unknown';
    if (!acc[key]) acc[key] = [];
    acc[key].push(u);
    return acc;
  }, {});

  return (
    <Modal
      title={isEdit ? 'Edit Lease' : 'New Lease'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave}>{isEdit ? 'Save Changes' : 'Create Lease'}</Button>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select label="Tenant" required error={errors.tenantId} {...f('tenantId')} className="sm:col-span-2">
          <option value="">Select tenant</option>
          {tenants.map(t => (
            <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>
          ))}
        </Select>

        <Select label="Unit" required error={errors.unitId} {...f('unitId')} className="sm:col-span-2">
          <option value="">Select unit</option>
          {Object.entries(unitsByProperty).map(([propName, propUnits]) => (
            <optgroup key={propName} label={propName}>
              {propUnits.map(u => (
                <option key={u.id} value={u.id}>Unit {u.unitNumber} ({capitalize(u.unitType)})</option>
              ))}
            </optgroup>
          ))}
        </Select>

        <Input label="Start Date" type="date" required error={errors.startDate} {...f('startDate')} />
        <Input label="End Date"   type="date" required error={errors.endDate}   {...f('endDate')} />

        <Input label="Monthly Rent" type="number" min={0} required error={errors.monthlyRent} {...f('monthlyRent')} />
        <Input label="Security Deposit" type="number" min={0} {...f('depositAmount')} />

        <Input
          label="Payment Day of Month"
          type="number" min={1} max={28}
          required
          error={errors.paymentDayOfMonth}
          {...f('paymentDayOfMonth')}
        />

        {isEdit && (
          <Select label="Status" {...f('status')}>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="expired">Expired</option>
            <option value="terminated">Terminated</option>
          </Select>
        )}

        <Textarea label="Notes" {...f('notes')} className="sm:col-span-2" />
      </div>

      {!isEdit && (
        <div className="mt-3 p-3 bg-blue-50 rounded-lg text-blue-700 text-xs">
          Monthly payment records will be auto-generated for the full lease term.
        </div>
      )}
    </Modal>
  );
}
