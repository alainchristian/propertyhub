import React from 'react';
import { Pencil, AlertTriangle } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { fmtCurrency, fmtDate, daysUntil, capitalize, today } from '../../utils/helpers';
import { PageHeader } from '../../components/ui/PageHeader';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

export default function LeaseDetail() {
  const { state, nav, navigate, openModal, dispatch, showToast } = useApp();
  const { leases, tenants, units, properties, payments, settings } = state;

  const lease  = leases.find(l => l.id === nav.params.id);
  if (!lease) return <div className="text-slate-500 p-8">Lease not found.</div>;

  const tenant = tenants.find(t => t.id === lease.tenantId);
  const unit   = units.find(u => u.id === lease.unitId);
  const prop   = unit ? properties.find(p => p.id === unit.propertyId) : null;

  const leasePayments = payments
    .filter(p => p.leaseId === lease.id)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const todayStr     = today();
  const totalDue     = leasePayments.reduce((s, p) => s + p.amount, 0);
  const totalPaid    = leasePayments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
  const totalOverdue = leasePayments.filter(p => p.status === 'pending' && p.dueDate < todayStr).reduce((s, p) => s + p.amount, 0);

  const handleTerminate = () => {
    openModal('confirm', {
      title: 'Terminate Lease',
      message: `Are you sure you want to terminate this lease for ${tenant?.firstName} ${tenant?.lastName}? This cannot be undone.`,
      confirmLabel: 'Terminate',
      variant: 'danger',
      onConfirm: () => {
        dispatch({ type: 'UPDATE_LEASE', payload: { ...lease, status: 'terminated' } });
        showToast('Lease terminated', 'success');
        navigate('leases');
      },
    });
  };

  const expiring = lease.status === 'active' && daysUntil(lease.endDate) <= 30 && daysUntil(lease.endDate) >= 0;

  return (
    <div>
      <PageHeader
        title={`Lease — ${tenant ? `${tenant.firstName} ${tenant.lastName}` : 'Unknown Tenant'}`}
        subtitle={prop ? `${prop.name} · Unit ${unit?.unitNumber}` : 'Unknown Property'}
        onBack={() => navigate('leases')}
        actions={
          <>
            {lease.status === 'active' && (
              <>
                <Button variant="secondary" icon={<Pencil size={14} />} onClick={() => openModal('lease', lease)}>Edit</Button>
                <Button variant="danger" onClick={handleTerminate}>Terminate</Button>
              </>
            )}
          </>
        }
      />

      {expiring && (
        <div className="mb-5 flex items-center gap-2 p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm font-medium">
          <AlertTriangle size={16} />
          This lease expires in {daysUntil(lease.endDate)} days
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lease Info */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-4">Lease Terms</h3>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <div><div className="text-slate-500">Status</div><Badge status={lease.status} className="mt-1" /></div>
              <div><div className="text-slate-500">Monthly Rent</div><div className="font-semibold text-teal-700 text-base mt-1">{fmtCurrency(lease.monthlyRent, settings)}</div></div>
              <div><div className="text-slate-500">Security Deposit</div><div className="font-medium mt-1">{fmtCurrency(lease.depositAmount, settings)}</div></div>
              <div><div className="text-slate-500">Start Date</div><div className="font-medium mt-1">{fmtDate(lease.startDate)}</div></div>
              <div><div className="text-slate-500">End Date</div><div className="font-medium mt-1">{fmtDate(lease.endDate)}</div></div>
              <div><div className="text-slate-500">Payment Day</div><div className="font-medium mt-1">Day {lease.paymentDayOfMonth}</div></div>
              {lease.notes && (
                <div className="col-span-3">
                  <div className="text-slate-500">Notes</div>
                  <div className="font-medium mt-1">{lease.notes}</div>
                </div>
              )}
            </div>
          </div>

          {/* Payment Summary */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm text-center">
              <div className="text-xl font-bold text-slate-800">{fmtCurrency(totalDue, settings)}</div>
              <div className="text-xs text-slate-500 mt-1">Total Due</div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm text-center">
              <div className="text-xl font-bold text-emerald-600">{fmtCurrency(totalPaid, settings)}</div>
              <div className="text-xs text-slate-500 mt-1">Paid</div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm text-center">
              <div className={`text-xl font-bold ${totalOverdue > 0 ? 'text-red-600' : 'text-slate-400'}`}>{fmtCurrency(totalOverdue, settings)}</div>
              <div className="text-xs text-slate-500 mt-1">Outstanding</div>
            </div>
          </div>

          {/* Payment Schedule */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div className="font-semibold text-slate-800">Payment Schedule</div>
              <Button size="sm" onClick={() => openModal('recordPayment', { leaseId: lease.id })}>Record Payment</Button>
            </div>
            {leasePayments.length === 0 ? (
              <div className="px-5 py-6 text-slate-500 text-sm">No payments generated</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>{['Due Date', 'Amount', 'Status', 'Paid Date', 'Method', ''].map(h => (
                    <th key={h} className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                  ))}</tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {leasePayments.map(p => {
                    const ov = p.status === 'pending' && p.dueDate < todayStr;
                    return (
                      <tr key={p.id}>
                        <td className="px-4 py-2">{fmtDate(p.dueDate)}</td>
                        <td className="px-4 py-2 font-medium">{fmtCurrency(p.amount, settings)}</td>
                        <td className="px-4 py-2"><Badge status={ov ? 'overdue' : p.status} /></td>
                        <td className="px-4 py-2">{p.paidDate ? fmtDate(p.paidDate) : '—'}</td>
                        <td className="px-4 py-2 text-slate-500">{p.method ? capitalize(p.method) : '—'}</td>
                        <td className="px-4 py-2">
                          {p.status !== 'paid' && (
                            <button
                              onClick={() => openModal('recordPayment', { paymentId: p.id, leaseId: lease.id })}
                              className="text-teal-600 hover:underline text-xs"
                            >Record</button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Right sidebar */}
        <div className="space-y-4">
          {/* Tenant */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-3">Tenant</h3>
            {tenant ? (
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-semibold">
                    {tenant.firstName[0]}{tenant.lastName[0]}
                  </div>
                  <div>
                    <div className="font-medium text-slate-900">{tenant.firstName} {tenant.lastName}</div>
                    <div className="text-sm text-slate-500">{tenant.phone}</div>
                  </div>
                </div>
                <button onClick={() => navigate('tenants:detail', { id: tenant.id })} className="text-sm text-teal-600 hover:underline">
                  View tenant profile →
                </button>
              </div>
            ) : <div className="text-slate-500 text-sm">Tenant not found</div>}
          </div>

          {/* Unit */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-3">Unit</h3>
            {unit ? (
              <div>
                <div className="font-medium text-slate-900">{prop?.name}</div>
                <div className="text-sm text-slate-500 mb-3">Unit {unit.unitNumber}</div>
                <button onClick={() => navigate('units:detail', { id: unit.id })} className="text-sm text-teal-600 hover:underline">
                  View unit →
                </button>
              </div>
            ) : <div className="text-slate-500 text-sm">Unit not found</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
