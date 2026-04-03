import React from 'react';
import { Plus, Pencil } from 'lucide-react';
import { DoorOpen, Phone } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { fmtCurrency, fmtDate, daysUntil, capitalize, today } from '../../utils/helpers';
import { PageHeader } from '../../components/ui/PageHeader';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';

export default function UnitDetail() {
  const { state, nav, navigate, openModal } = useApp();
  const { units, properties, leases, payments, maintenance, tenants, settings } = state;

  const unit = units.find(u => u.id === nav.params.id);
  if (!unit) return <div className="text-slate-500 p-8">Unit not found.</div>;

  const prop        = properties.find(p => p.id === unit.propertyId);
  const activeLease = leases.find(l => l.unitId === unit.id && l.status === 'active');
  const tenant      = activeLease ? tenants.find(t => t.id === activeLease.tenantId) : null;
  const unitLeases  = leases.filter(l => l.unitId === unit.id).sort((a, b) => b.startDate.localeCompare(a.startDate));
  const todayStr    = today();
  const unitPayments = payments
    .filter(p => unitLeases.some(l => l.id === p.leaseId))
    .sort((a, b) => b.dueDate.localeCompare(a.dueDate))
    .slice(0, 10);
  const unitMaint = maintenance.filter(m => m.unitId === unit.id);

  return (
    <div>
      <PageHeader
        title={`Unit ${unit.unitNumber}`}
        subtitle={prop?.name}
        onBack={() => navigate('units')}
        actions={
          <>
            <Button variant="secondary" icon={<Pencil size={14} />} onClick={() => openModal('unit', unit)}>Edit</Button>
            {!activeLease && (
              <Button icon={<Plus size={14} />} onClick={() => openModal('lease', { unitId: unit.id })}>Create Lease</Button>
            )}
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-5">
          {/* Unit details */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-3">Unit Details</h3>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <div><div className="text-slate-500">Type</div><div className="font-medium">{capitalize(unit.unitType)}</div></div>
              <div><div className="text-slate-500">Status</div><Badge status={unit.status} className="mt-1" /></div>
              <div><div className="text-slate-500">Floor</div><div className="font-medium">{unit.floor ?? '—'}</div></div>
              <div><div className="text-slate-500">Area</div><div className="font-medium">{unit.area ? `${unit.area} ${settings.areaUnit}` : '—'}</div></div>
              <div><div className="text-slate-500">Bedrooms</div><div className="font-medium">{unit.bedrooms ?? '—'}</div></div>
              <div><div className="text-slate-500">Bathrooms</div><div className="font-medium">{unit.bathrooms ?? '—'}</div></div>
              <div><div className="text-slate-500">Base Rent</div><div className="font-medium">{fmtCurrency(unit.baseRent, settings)}</div></div>
              {unit.amenities && (
                <div className="col-span-2">
                  <div className="text-slate-500">Amenities</div>
                  <div className="font-medium">{unit.amenities}</div>
                </div>
              )}
            </div>
          </div>

          {/* Payments */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100 font-semibold text-slate-800">Payment History</div>
            {unitPayments.length === 0 ? (
              <div className="px-5 py-6 text-slate-500 text-sm">No payments yet</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>{['Due Date', 'Amount', 'Status', 'Method'].map(h =>
                    <th key={h} className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                  )}</tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {unitPayments.map(p => {
                    const ov = p.status === 'pending' && p.dueDate < todayStr;
                    return (
                      <tr key={p.id}>
                        <td className="px-4 py-2">{fmtDate(p.dueDate)}</td>
                        <td className="px-4 py-2 font-medium">{fmtCurrency(p.amount, settings)}</td>
                        <td className="px-4 py-2"><Badge status={ov ? 'overdue' : p.status} /></td>
                        <td className="px-4 py-2 text-slate-500">{p.method ? capitalize(p.method) : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Maintenance */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div className="font-semibold text-slate-800">Maintenance Requests</div>
              <Button size="sm" icon={<Plus size={12} />} onClick={() => openModal('maintenance', { unitId: unit.id })}>New</Button>
            </div>
            {unitMaint.length === 0 ? (
              <div className="px-5 py-6 text-slate-500 text-sm">No maintenance requests</div>
            ) : (
              <div className="divide-y divide-slate-50">
                {unitMaint.map(m => (
                  <div key={m.id} className="px-5 py-3 flex items-center justify-between">
                    <div>
                      <div className="font-medium text-slate-800 text-sm">{m.title}</div>
                      <div className="text-xs text-slate-500">{fmtDate(m.reportedDate)} · {capitalize(m.category)}</div>
                    </div>
                    <div className="flex gap-2">
                      <Badge status={m.priority} />
                      <Badge status={m.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Tenant card */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-3">Current Tenant</h3>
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
            ) : (
              <div className="text-slate-500 text-sm">No active tenant</div>
            )}
          </div>

          {/* Active lease */}
          {activeLease && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h3 className="font-semibold text-slate-800 mb-3">Active Lease</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Monthly Rent</span><span className="font-semibold text-slate-900">{fmtCurrency(activeLease.monthlyRent, settings)}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Start</span><span>{fmtDate(activeLease.startDate)}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">End</span><span>{fmtDate(activeLease.endDate)}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Deposit</span><span>{fmtCurrency(activeLease.depositAmount, settings)}</span></div>
              </div>
              {daysUntil(activeLease.endDate) <= 30 && daysUntil(activeLease.endDate) >= 0 && (
                <div className="mt-2 p-2 bg-amber-50 rounded-lg text-amber-700 text-xs font-medium">
                  Expires in {daysUntil(activeLease.endDate)} days
                </div>
              )}
              <button onClick={() => navigate('leases:detail', { id: activeLease.id })} className="mt-3 text-sm text-teal-600 hover:underline">
                View lease details →
              </button>
            </div>
          )}

          {/* Lease history */}
          {unitLeases.filter(l => l.status !== 'active').length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <h3 className="font-semibold text-slate-800 mb-2 text-sm">Lease History</h3>
              <div className="space-y-2">
                {unitLeases.filter(l => l.status !== 'active').map(l => (
                  <div key={l.id} className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">{fmtDate(l.startDate)} – {fmtDate(l.endDate)}</span>
                    <Badge status={l.status} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
