import React, { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Forms';
import { PROPERTY_TYPES } from '../../constants';
import { capitalize } from '../../utils/helpers';
import { useApp } from '../../store/AppContext';

export default function PropertyForm({ data, onSave, onClose }) {
  const { state } = useApp();
  const isEdit = !!data?.id;

  const [form, setForm] = useState({
    name:            data?.name            ?? '',
    address:         data?.address         ?? '',
    city:            data?.city            ?? '',
    country:         data?.country         ?? 'Rwanda',
    propertyType:    data?.propertyType    ?? 'residential-only',
    description:     data?.description     ?? '',
    acquisitionDate: data?.acquisitionDate ?? '',
    totalArea:       data?.totalArea       ?? '',
    floors:          data?.floors          ?? '',
    yearBuilt:       data?.yearBuilt       ?? '',
    notes:           data?.notes           ?? '',
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim())    e.name    = 'Name is required';
    if (!form.address.trim()) e.address = 'Address is required';
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    onSave({
      ...data,
      ...form,
      totalArea: Number(form.totalArea) || null,
      floors:    Number(form.floors)    || null,
      yearBuilt: Number(form.yearBuilt) || null,
    });
  };

  const f = k => ({
    value:    form[k],
    onChange: e => { setForm(p => ({ ...p, [k]: e.target.value })); setErrors(p => ({ ...p, [k]: '' })); },
  });

  return (
    <Modal
      title={isEdit ? 'Edit Property' : 'Add Property'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave}>{isEdit ? 'Save Changes' : 'Add Property'}</Button>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Property Name" required error={errors.name}    {...f('name')}    className="sm:col-span-2" />
        <Input label="Address"       required error={errors.address} {...f('address')} className="sm:col-span-2" />
        <Input label="City"    {...f('city')} />
        <Input label="Country" {...f('country')} />
        <Select label="Property Type" required {...f('propertyType')}>
          {PROPERTY_TYPES.map(t => <option key={t} value={t}>{capitalize(t)}</option>)}
        </Select>
        <Input label="Acquisition Date" type="date" {...f('acquisitionDate')} />
        <Input label={`Total Area (${state.settings.areaUnit})`} type="number" min={0} {...f('totalArea')} />
        <Input label="Floors"      type="number" min={1}    {...f('floors')} />
        <Input label="Year Built"  type="number" min={1900} max={2030} {...f('yearBuilt')} />
        <Textarea label="Description" {...f('description')} className="sm:col-span-2" />
        <Textarea label="Notes"       {...f('notes')}       className="sm:col-span-2" />
      </div>
    </Modal>
  );
}
