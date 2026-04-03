import React from 'react';
import { Pencil, Phone, Mail, User, Calendar } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { fmtCurrency, fmtDate, capitalize, today } from '../../utils/helpers';
import { PageHeader } from '../../components/ui/PageHeader';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

export default function TenantDetail() {
  const { state, nav, navigate, openModal } = useApp();
  const { tenants, leases, units, properties, payments, settings } = state;

  const tenant = tenants.find(t => t.id === nav.params.id);
  if (!tenant) return <div className="text-slate-500 p-8">Tenant not found.</div>;

  const tenantLeases  = leases.filter(l => l.tenantId === tenant.id).sort((a, b) => b.startDate.localeCompare(a.startDate));
  const activeLease   = tenantLeases.find(l => l.status === 'active');
  const unit          = activeLease ? units.find(u => u.id === activeLease.unitId) : null;
  const prop          = unit ? properties.find(p => p.id === unit.propertyId) : null;
  const todayStr      = today();
  const tenantPayments = payments
    .filter(p => tenantLeases.some(l => l.id === p.leaseId))
    .sort((a, b) => b.dueDate.localeCompare(a.dueDate))
    .slice(0, 10);
  const totalPaid    = tenantPayments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
  const totalOverdue = tenantPayments.filter(p => p.status === 'pending' && p.dueDate < todayStr).reduce((s, p) => s + p.amount, 0);

  return (
    <div>
      <PageHeader
        title={`${tenant.firstName} ${tenant.lastName}`}
        subtitle="Tenant Profile"
        onBack={() => navigate('tenants')}
        actions={<Button variant="secondary" icon={<Pencil size={14} />} onClick={() => openModal('tenant', tenant)}>Edit</Button>}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left sidebar */}
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-bold text-xl">
                {tenant.firstName[0]}{tenant.lastName[0]}
              </div>
              <div>
                <div className="text-lg font-bold text-slate-900">{tenant.firstName} {tenant.lastName}</div>
                {activeLease
                  ? <Badge status="active" label="Active Tenant" />
                  : <Badge status="vacant" label="No Active Lease" />}
              </div>
            </div>
            <div className="space-y-2 text-sm">
              {tenant.phone && <div className="flex items-center gap-2 text-slate-600"><Phone size={14} />{tenant.phone}</div>}
              {tenant.email && <div className="flex items-center gap-2 text-slate-600"><Mail size={14} />{tenant.email}</div>}
              {tenant.idNumber && <div className="flex items-center gap-2 text-slate-600"><User size={14} />ID: {tenant.idNumber}</div>}
              {tenant.dateOfBirth && <div className="flex items-center gap-2 text-slate-600"><Calendar size={14} />{fmtDate(tenant.dateOfBirth)}</div>}
            </div>
          </div>

          {(tenant.emergencyContact || tenant.emergencyPhone) && (
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <h3 className="font-semibold text-slate-800 mb-2 text-sm">Emergency Contact</h3>
              <div className="text-sm text-slate-600">{tenant.emergencyContact}</div>
              <div className="text-sm text-slate-500">{tenant.emergencyPhone}</div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm text-center">
              <div className="text-xl font-bold text-emerald-600">{fmtCurrency(totalPaid, settings)}</div>
              <div className="text-xs text-slate-500 mt-1">Total Paid</div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm text-center">
              <div className={`text-xl font-bold ${totalOverdue > 0 ? 'text-red-600' : 'text-slate-400'}`}>{fmtCurrency(totalOverdue, settings)}</div>
              <div className="text-xs text-slate-500 mt-1">Outstanding</div>
            </div>
          </div>
        </div>

        {/* Right main area */}
        <div className="lg:col-span-2 space-y-5">
          {activeLease && unit && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h3 className="font-semibold text-slate-800 mb-3">Current Lease</h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                <div><div className="text-slate-500">Property</div><div className="font-medium">{prop?.name}</div></div>
                <div><div className="text-slate-500">Unit</div><div className="font-medium">{unit.unitNumber}</div></div>
                <div><div className="text-slate-500">Monthly Rent</div><div className="font-semibold text-teal-700">{fmtCurrency(activeLease.monthlyRent, settings)}</div></div>
                <div><div className="text-slate-500">End Date</div><div className="font-medium">{fmtDate(activeLease.endDate)}</div></div>
              </div>
              <button onClick={() => navigate('leases:detail', { id: activeLease.id })} className="mt-3 text-sm text-teal-600 hover:underline">
                View full lease →
              </button>
            </div>
          )}

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100 font-semibold text-slate-800">Payment History</div>
            {tenantPayments.length === 0 ? (
              <div className="px-5 py-6 text-slate-500 text-sm">No payments</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>{['Due', 'Amount', 'Status', 'Paid Date', 'Method'].map(h =>
                    <th key={h} className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                  )}</tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {tenantPayments.map(p => {
                    const ov = p.status === 'pending' && p.dueDate < todayStr;
                    return (
                      <tr key={p.id}>
                        <td className="px-4 py-2">{fmtDate(p.dueDate)}</td>
                        <td className="px-4 py-2 font-medium">{fmtCurrency(p.amount, settings)}</td>
                        <td className="px-4 py-2"><Badge status={ov ? 'overdue' : p.status} /></td>
                        <td className="px-4 py-2">{p.paidDate ? fmtDate(p.paidDate) : '—'}</td>
                        <td className="px-4 py-2 text-slate-500">{p.method ? capitalize(p.method) : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
