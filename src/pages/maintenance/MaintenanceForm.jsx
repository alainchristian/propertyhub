import React, { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Forms';
import { useApp } from '../../store/AppContext';
import { today, capitalize } from '../../utils/helpers';
import { MAINT_CATEGORIES, MAINT_PRIORITIES, MAINT_STATUSES } from '../../constants';

export default function MaintenanceForm({ data, onSave, onClose }) {
  const { state } = useApp();
  const { units, properties } = state;
  const isEdit = !!data?.id;

  const [form, setForm] = useState({
    unitId:       data?.unitId       ?? '',
    title:        data?.title        ?? '',
    description:  data?.description  ?? '',
    category:     data?.category     ?? 'general',
    priority:     data?.priority     ?? 'medium',
    status:       data?.status       ?? 'open',
    reportedDate: data?.reportedDate ?? today(),
    resolvedDate: data?.resolvedDate ?? '',
    estimatedCost: data?.estimatedCost ?? '',
    actualCost:    data?.actualCost    ?? '',
    assignedTo:    data?.assignedTo    ?? '',
    notes:         data?.notes         ?? '',
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.unitId)       e.unitId = 'Unit is required';
    if (!form.title.trim()) e.title  = 'Title is required';
    if (!form.reportedDate) e.reportedDate = 'Reported date is required';
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    onSave({
      ...data,
      ...form,
      estimatedCost: Number(form.estimatedCost) || null,
      actualCost:    Number(form.actualCost)    || null,
      resolvedDate:  form.resolvedDate || null,
    });
  };

  const f = k => ({
    value:    form[k],
    onChange: e => { setForm(p => ({ ...p, [k]: e.target.value })); setErrors(p => ({ ...p, [k]: '' })); },
  });

  // Group units by property
  const unitsByProperty = units.reduce((acc, u) => {
    const prop = properties.find(p => p.id === u.propertyId);
    const key  = prop?.name ?? 'Unknown';
    if (!acc[key]) acc[key] = [];
    acc[key].push(u);
    return acc;
  }, {});

  return (
    <Modal
      title={isEdit ? 'Edit Maintenance Request' : 'New Maintenance Request'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave}>{isEdit ? 'Save Changes' : 'Create Request'}</Button>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select label="Unit" required error={errors.unitId} {...f('unitId')} className="sm:col-span-2">
          <option value="">Select unit</option>
          {Object.entries(unitsByProperty).map(([propName, propUnits]) => (
            <optgroup key={propName} label={propName}>
              {propUnits.map(u => (
                <option key={u.id} value={u.id}>Unit {u.unitNumber}</option>
              ))}
            </optgroup>
          ))}
        </Select>

        <Input label="Title" required error={errors.title} placeholder="e.g. Leaking pipe in bathroom" {...f('title')} className="sm:col-span-2" />

        <Select label="Category" required {...f('category')}>
          {MAINT_CATEGORIES.map(c => <option key={c} value={c}>{capitalize(c)}</option>)}
        </Select>

        <Select label="Priority" required {...f('priority')}>
          {MAINT_PRIORITIES.map(p => <option key={p} value={p}>{capitalize(p)}</option>)}
        </Select>

        <Select label="Status" {...f('status')}>
          {MAINT_STATUSES.map(s => <option key={s} value={s}>{capitalize(s.replace(/-/g, ' '))}</option>)}
        </Select>

        <Input label="Reported Date" type="date" required error={errors.reportedDate} {...f('reportedDate')} />

        <Input label="Resolved Date" type="date" {...f('resolvedDate')} />
        <Input label="Assigned To"   {...f('assignedTo')} />

        <Input label="Estimated Cost" type="number" min={0} {...f('estimatedCost')} />
        <Input label="Actual Cost"    type="number" min={0} {...f('actualCost')} />

        <Textarea label="Description" {...f('description')} className="sm:col-span-2" />
        <Textarea label="Notes"       {...f('notes')}       className="sm:col-span-2" />
      </div>
    </Modal>
  );
}
