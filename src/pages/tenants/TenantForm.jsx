import React, { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input, Textarea } from '../../components/ui/Forms';

export default function TenantForm({ data, onSave, onClose }) {
  const isEdit = !!data?.id;

  const [form, setForm] = useState({
    firstName:        data?.firstName        ?? '',
    lastName:         data?.lastName         ?? '',
    email:            data?.email            ?? '',
    phone:            data?.phone            ?? '',
    idNumber:         data?.idNumber         ?? '',
    dateOfBirth:      data?.dateOfBirth      ?? '',
    emergencyContact: data?.emergencyContact ?? '',
    emergencyPhone:   data?.emergencyPhone   ?? '',
    notes:            data?.notes            ?? '',
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'First name is required';
    if (!form.lastName.trim())  e.lastName  = 'Last name is required';
    if (!form.phone.trim())     e.phone     = 'Phone is required';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email';
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    onSave({ ...data, ...form });
  };

  const f = k => ({
    value:    form[k],
    onChange: e => { setForm(p => ({ ...p, [k]: e.target.value })); setErrors(p => ({ ...p, [k]: '' })); },
  });

  return (
    <Modal
      title={isEdit ? 'Edit Tenant' : 'Add Tenant'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave}>{isEdit ? 'Save Changes' : 'Add Tenant'}</Button>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="First Name" required error={errors.firstName} {...f('firstName')} />
        <Input label="Last Name"  required error={errors.lastName}  {...f('lastName')} />
        <Input label="Phone"      required error={errors.phone}     {...f('phone')} />
        <Input label="Email" type="email" error={errors.email}      {...f('email')} />
        <Input label="ID / Passport Number"  {...f('idNumber')} />
        <Input label="Date of Birth" type="date" {...f('dateOfBirth')} />
        <Input label="Emergency Contact Name"  {...f('emergencyContact')} />
        <Input label="Emergency Contact Phone" {...f('emergencyPhone')} />
        <Textarea label="Notes" {...f('notes')} className="sm:col-span-2" />
      </div>
    </Modal>
  );
}
