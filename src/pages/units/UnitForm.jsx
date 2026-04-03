import React, { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Forms';
import { UNIT_TYPES, UNIT_STATUSES } from '../../constants';
import { capitalize } from '../../utils/helpers';
import { useApp } from '../../store/AppContext';

export default function UnitForm({ data, onSave, onClose }) {
  const { state } = useApp();
  const { properties, units } = state;
  const isEdit = !!data?.id;

  const [form, setForm] = useState({
    propertyId:  data?.propertyId  ?? (properties[0]?.id ?? ''),
    unitNumber:  data?.unitNumber  ?? '',
    unitType:    data?.unitType    ?? 'residential',
    floor:       data?.floor       ?? '',
    area:        data?.area        ?? '',
    bedrooms:    data?.bedrooms    ?? '',
    bathrooms:   data?.bathrooms   ?? '',
    baseRent:    data?.baseRent    ?? '',
    status:      data?.status      ?? 'vacant',
    amenities:   data?.amenities   ?? '',
    description: data?.description ?? '',
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.propertyId) e.propertyId = 'Property is required';
    if (!form.unitNumber.trim()) {
      e.unitNumber = 'Unit number is required';
    } else {
      const dup = units.find(
        u => u.propertyId === form.propertyId
          && u.unitNumber === form.unitNumber.trim()
          && u.id !== data?.id
      );
      if (dup) e.unitNumber = 'Unit number already exists in this property';
    }
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    onSave({
      ...data,
      ...form,
      floor:     form.floor     !== '' ? Number(form.floor)     : null,
      area:      Number(form.area)      || null,
      bedrooms:  Number(form.bedrooms)  || null,
      bathrooms: Number(form.bathrooms) || null,
      baseRent:  Number(form.baseRent)  || null,
    });
  };

  const f = k => ({
    value:    form[k],
    onChange: e => { setForm(p => ({ ...p, [k]: e.target.value })); setErrors(p => ({ ...p, [k]: '' })); },
  });

  return (
    <Modal
      title={isEdit ? 'Edit Unit' : 'Add Unit'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave}>{isEdit ? 'Save Changes' : 'Add Unit'}</Button>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select label="Property" required error={errors.propertyId} {...f('propertyId')} className="sm:col-span-2">
          <option value="">Select property</option>
          {properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
        <Input label="Unit Number" required error={errors.unitNumber} placeholder="e.g. A101" {...f('unitNumber')} />
        <Select label="Unit Type" required {...f('unitType')}>
          {UNIT_TYPES.map(t => <option key={t} value={t}>{capitalize(t)}</option>)}
        </Select>
        <Input label="Floor"     type="number"                  {...f('floor')} />
        <Input label={`Area (${state.settings.areaUnit})`} type="number" min={0} {...f('area')} />
        <Input label="Bedrooms"  type="number" min={0}          {...f('bedrooms')} />
        <Input label="Bathrooms" type="number" min={0}          {...f('bathrooms')} />
        <Input label="Base Rent" type="number" min={0}          {...f('baseRent')} />
        <Select label="Status" {...f('status')}>
          {UNIT_STATUSES.map(s => <option key={s} value={s}>{capitalize(s)}</option>)}
        </Select>
        <Input label="Amenities" placeholder="parking, balcony, gym" {...f('amenities')} className="sm:col-span-2" />
        <Textarea label="Description" {...f('description')} className="sm:col-span-2" />
      </div>
    </Modal>
  );
}
