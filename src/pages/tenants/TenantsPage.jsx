import React, { useState, useMemo } from 'react';
import { Plus, Pencil, Trash2, Mail } from 'lucide-react';
import { Users } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { SearchInput } from '../../components/ui/SearchInput';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';

export default function TenantsPage() {
  const { state, navigate, openModal } = useApp();
  const { tenants, leases, units, properties } = state;
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return tenants.filter(t =>
      !q
      || `${t.firstName} ${t.lastName}`.toLowerCase().includes(q)
      || (t.email  ?? '').toLowerCase().includes(q)
      || (t.phone  ?? '').includes(q)
    );
  }, [tenants, search]);

  const getTenantLocation = (tenantId) => {
    const al   = leases.find(l => l.tenantId === tenantId && l.status === 'active');
    if (!al) return null;
    const unit = units.find(u => u.id === al.unitId);
    const prop = unit ? properties.find(p => p.id === unit.propertyId) : null;
    return { unit, prop };
  };

  return (
    <div>
      <PageHeader
        title="Tenants"
        subtitle={`${tenants.length} tenants`}
        actions={<Button icon={<Plus size={16} />} onClick={() => openModal('tenant')}>Add Tenant</Button>}
      />

      <div className="mb-5">
        <SearchInput value={search} onChange={setSearch} placeholder="Search by name, email or phone…" />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Users} title="No Tenants Yet" subtitle="Add your first tenant to get started"
          action="Add Tenant" onAction={() => openModal('tenant')} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(t => {
            const loc = getTenantLocation(t.id);
            return (
              <div
                key={t.id}
                className="bg-white rounded-xl border border-slate-200 shadow-sm hover:border-teal-300 hover:shadow-md transition-all cursor-pointer p-5"
                onClick={() => navigate('tenants:detail', { id: t.id })}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-semibold text-sm">
                      {t.firstName[0]}{t.lastName[0]}
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900">{t.firstName} {t.lastName}</div>
                      <div className="text-sm text-slate-500">{t.phone}</div>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={e => { e.stopPropagation(); openModal('tenant', t); }} className="p-1 text-slate-400 hover:text-slate-600"><Pencil size={13} /></button>
                    <button onClick={e => { e.stopPropagation(); openModal('deleteTenant', t); }} className="p-1 text-slate-400 hover:text-red-500"><Trash2 size={13} /></button>
                  </div>
                </div>
                {t.email && (
                  <div className="text-sm text-slate-500 mb-2 flex items-center gap-1">
                    <Mail size={12} />{t.email}
                  </div>
                )}
                {loc ? (
                  <div className="text-sm bg-green-50 rounded-lg px-3 py-2">
                    <span className="font-medium text-green-700">{loc.prop?.name}</span>
                    <span className="text-green-600"> · Unit {loc.unit?.unitNumber}</span>
                  </div>
                ) : (
                  <div className="text-sm text-slate-400 italic">No active lease</div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
