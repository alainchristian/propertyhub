import React from 'react';
import { useApp } from '../../store/AppContext';
import { ConfirmDialog } from '../ui/Modal';

// Forms
import PropertyForm     from '../../pages/properties/PropertyForm';
import UnitForm         from '../../pages/units/UnitForm';
import TenantForm       from '../../pages/tenants/TenantForm';
import LeaseForm        from '../../pages/leases/LeaseForm';
import RecordPaymentForm from '../../pages/payments/RecordPaymentForm';
import BulkMarkPaidForm  from '../../pages/payments/BulkMarkPaidForm';
import MaintenanceForm  from '../../pages/maintenance/MaintenanceForm';

export function ModalManager() {
  const { modal, closeModal, dispatch, showToast } = useApp();

  if (!modal?.type) return null;

  const { type, data } = modal;

  /* ── Generic save helpers ──────────────────────────────────────── */
  const saveProperty = payload => {
    dispatch({ type: payload.id ? 'UPDATE_PROPERTY' : 'ADD_PROPERTY', payload });
    showToast(payload.id ? 'Property updated' : 'Property added', 'success');
    closeModal();
  };

  const saveUnit = payload => {
    dispatch({ type: payload.id ? 'UPDATE_UNIT' : 'ADD_UNIT', payload });
    showToast(payload.id ? 'Unit updated' : 'Unit added', 'success');
    closeModal();
  };

  const saveTenant = payload => {
    dispatch({ type: payload.id ? 'UPDATE_TENANT' : 'ADD_TENANT', payload });
    showToast(payload.id ? 'Tenant updated' : 'Tenant added', 'success');
    closeModal();
  };

  const saveLease = payload => {
    dispatch({ type: payload.id ? 'UPDATE_LEASE' : 'ADD_LEASE', payload });
    showToast(payload.id ? 'Lease updated' : 'Lease created', 'success');
    closeModal();
  };

  const saveMaintenance = payload => {
    dispatch({ type: payload.id ? 'UPDATE_MAINTENANCE' : 'ADD_MAINTENANCE', payload });
    showToast(payload.id ? 'Request updated' : 'Request created', 'success');
    closeModal();
  };

  const recordPayment = ({ paymentId, paidDate, method, notes }) => {
    dispatch({ type: 'UPDATE_PAYMENT', payload: { id: paymentId, status: 'paid', paidDate, method, notes } });
    showToast('Payment recorded', 'success');
    closeModal();
  };

  const bulkMarkPaid = ({ paymentIds, paidDate, method }) => {
    dispatch({ type: 'UPDATE_PAYMENTS_BULK', payload: { ids: paymentIds, paidDate, method, status: 'paid' } });
    showToast(`${paymentIds.length} payments marked as paid`, 'success');
    closeModal();
  };

  const deleteEntity = (actionType, name) => {
    dispatch({ type: actionType, payload: { id: data.id } });
    showToast(`${name} deleted`, 'success');
    closeModal();
  };

  /* ── Modal routing ─────────────────────────────────────────────── */
  switch (type) {
    case 'property':
      return <PropertyForm data={data} onSave={saveProperty} onClose={closeModal} />;

    case 'unit':
      return <UnitForm data={data} onSave={saveUnit} onClose={closeModal} />;

    case 'tenant':
      return <TenantForm data={data} onSave={saveTenant} onClose={closeModal} />;

    case 'lease':
      return <LeaseForm data={data} onSave={saveLease} onClose={closeModal} />;

    case 'maintenance':
      return <MaintenanceForm data={data} onSave={saveMaintenance} onClose={closeModal} />;

    case 'recordPayment':
      return <RecordPaymentForm data={data} onSave={recordPayment} onClose={closeModal} />;

    case 'bulkMarkPaid':
      return <BulkMarkPaidForm data={data} onSave={bulkMarkPaid} onClose={closeModal} />;

    /* ── Delete confirmations ── */
    case 'deleteProperty':
      return (
        <ConfirmDialog
          title="Delete Property"
          message={`Delete "${data?.name}"? This action cannot be undone.`}
          confirmLabel="Delete"
          variant="danger"
          onConfirm={() => deleteEntity('DELETE_PROPERTY', 'Property')}
          onCancel={closeModal}
        />
      );

    case 'deleteTenant':
      return (
        <ConfirmDialog
          title="Delete Tenant"
          message={`Delete ${data?.firstName} ${data?.lastName}? This action cannot be undone.`}
          confirmLabel="Delete"
          variant="danger"
          onConfirm={() => deleteEntity('DELETE_TENANT', 'Tenant')}
          onCancel={closeModal}
        />
      );

    case 'deleteUnit':
      return (
        <ConfirmDialog
          title="Delete Unit"
          message={`Delete unit "${data?.unitNumber}"? This action cannot be undone.`}
          confirmLabel="Delete"
          variant="danger"
          onConfirm={() => deleteEntity('DELETE_UNIT', 'Unit')}
          onCancel={closeModal}
        />
      );

    case 'confirm':
      // Generic confirm dialog: data = { title, message, confirmLabel, variant, onConfirm }
      return (
        <ConfirmDialog
          title={data?.title ?? 'Confirm'}
          message={data?.message ?? 'Are you sure?'}
          confirmLabel={data?.confirmLabel ?? 'Confirm'}
          variant={data?.variant ?? 'primary'}
          onConfirm={() => { data?.onConfirm?.(); closeModal(); }}
          onCancel={closeModal}
        />
      );

    default:
      return null;
  }
}
