import React from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { fmtCurrency, fmtDate, capitalize, today } from '../../utils/helpers';
import { KpiCard } from '../../components/ui/KpiCard';
import { PageHeader } from '../../components/ui/PageHeader';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Coins, DoorOpen, Users, AlertTriangle, MapPin } from 'lucide-react';

export default function PropertyDetail() {
  const { state, nav, navigate, openModal } = useApp();
  const { properties, units, leases, payments, settings } = state;

  const prop = properties.find(p => p.id === nav.params.id);
  if (!prop) return <div className="text-slate-500 p-8">Property not found.</div>;

  const propUnits  = units.filter(u => u.propertyId === prop.id);
  const activeLeaseIds = leases
    .filter(l => l.status === 'active' && propUnits.some(u => u.id === l.unitId))
    .map(l => l.id);
  const revenue    = leases.filter(l => activeLeaseIds.includes(l.id)).reduce((s, l) => s + (l.monthlyRent || 0), 0);
  const todayStr   = today();
  const overdue    = payments.filter(p => activeLeaseIds.includes(p.leaseId) && p.status === 'pending' && p.dueDate < todayStr).length;

  return (
    <div>
      <PageHeader
        title={prop.name}
        subtitle={prop.address}
        onBack={() => navigate('properties')}
        actions={
          <>
            <Button variant="secondary" icon={<Pencil size={14} />} onClick={() => openModal('property', prop)}>Edit</Button>
            <Button icon={<Plus size={14} />} onClick={() => openModal('unit', { propertyId: prop.id })}>Add Unit</Button>
          </>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard icon={DoorOpen}      label="Total Units"      value={propUnits.length}                      color="blue" />
        <KpiCard icon={Users}         label="Occupied"         value={propUnits.filter(u => u.status === 'occupied').length} color="green" />
        <KpiCard icon={Coins}         label="Monthly Revenue"  value={fmtCurrency(revenue, settings)}        color="emerald" />
        <KpiCard icon={AlertTriangle} label="Overdue"          value={overdue}                               color={overdue > 0 ? 'red' : 'green'} />
      </div>

      {/* Property details */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 mb-6">
        <h3 className="font-semibold text-slate-800 mb-3">Property Details</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div><div className="text-slate-500">Type</div><div className="font-medium">{capitalize(prop.propertyType)}</div></div>
          <div><div className="text-slate-500">City</div><div className="font-medium">{prop.city || '—'}</div></div>
          <div><div className="text-slate-500">Year Built</div><div className="font-medium">{prop.yearBuilt || '—'}</div></div>
          <div><div className="text-slate-500">Total Area</div><div className="font-medium">{prop.totalArea ? `${prop.totalArea} ${settings.areaUnit}` : '—'}</div></div>
          <div><div className="text-slate-500">Floors</div><div className="font-medium">{prop.floors || '—'}</div></div>
          <div><div className="text-slate-500">Acquired</div><div className="font-medium">{fmtDate(prop.acquisitionDate)}</div></div>
          {prop.description && (
            <div className="col-span-2">
              <div className="text-slate-500">Description</div>
              <div className="font-medium">{prop.description}</div>
            </div>
          )}
        </div>
      </div>

      {/* Units table */}
      <h3 className="font-semibold text-slate-800 mb-3">Units ({propUnits.length})</h3>
      {propUnits.length === 0 ? (
        <EmptyState icon={DoorOpen} title="No Units Yet" subtitle="Add units to this property"
          action="Add Unit" onAction={() => openModal('unit', { propertyId: prop.id })} />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                {['Unit #', 'Type', 'Floor', 'Area', 'Rent', 'Status', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left font-medium text-slate-600 text-xs uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {propUnits.map(u => {
                const al = leases.find(l => l.unitId === u.id && l.status === 'active');
                return (
                  <tr key={u.id} className="hover:bg-slate-50 cursor-pointer"
                    onClick={() => navigate('units:detail', { id: u.id })}>
                    <td className="px-4 py-3 font-medium">{u.unitNumber}</td>
                    <td className="px-4 py-3 text-slate-600">{capitalize(u.unitType)}</td>
                    <td className="px-4 py-3 text-slate-600">{u.floor ?? '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{u.area ? `${u.area} ${settings.areaUnit}` : '—'}</td>
                    <td className="px-4 py-3">{fmtCurrency(al ? al.monthlyRent : u.baseRent, settings)}</td>
                    <td className="px-4 py-3"><Badge status={u.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button onClick={e => { e.stopPropagation(); openModal('unit', u); }} className="p-1 text-slate-400 hover:text-slate-600"><Pencil size={14} /></button>
                        <button onClick={e => { e.stopPropagation(); openModal('deleteUnit', u); }} className="p-1 text-slate-400 hover:text-red-500"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
