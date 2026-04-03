import React, { useState, useMemo } from 'react';
import { Plus, MapPin, Pencil, Trash2 } from 'lucide-react';
import { Building2 } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { fmtCurrency, capitalize, today } from '../../utils/helpers';
import { PROPERTY_TYPES } from '../../constants';
import { PageHeader } from '../../components/ui/PageHeader';
import { SearchInput } from '../../components/ui/SearchInput';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';

export default function PropertiesPage() {
  const { state, navigate, openModal } = useApp();
  const { properties, units, leases, payments, maintenance, settings } = state;
  const [search, setSearch]       = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const todayStr = today();

  const filtered = useMemo(() =>
    properties.filter(p => {
      const q = search.toLowerCase();
      const matchSearch = !q || p.name.toLowerCase().includes(q) || p.address.toLowerCase().includes(q) || (p.city ?? '').toLowerCase().includes(q);
      return matchSearch && (!typeFilter || p.propertyType === typeFilter);
    }),
    [properties, search, typeFilter]
  );

  const getStats = (propId) => {
    const propUnits   = units.filter(u => u.propertyId === propId);
    const occupied    = propUnits.filter(u => u.status === 'occupied').length;
    const activeLeaseList = leases.filter(l => l.status === 'active' && propUnits.some(u => u.id === l.unitId));
    const revenue     = activeLeaseList.reduce((s, l) => s + (l.monthlyRent || 0), 0);
    const openMaint   = maintenance.filter(m =>
      (m.status === 'open' || m.status === 'in-progress') && propUnits.some(u => u.id === m.unitId)
    ).length;
    return {
      total: propUnits.length,
      occupied,
      revenue,
      openMaint,
      activeLeases: activeLeaseList.length,
    };
  };

  return (
    <div>
      <PageHeader
        title="Properties"
        subtitle={`${properties.length} properties`}
        actions={<Button icon={<Plus size={16} />} onClick={() => openModal('property')}>Add Property</Button>}
      />

      <div className="flex gap-3 mb-5">
        <SearchInput value={search} onChange={setSearch} placeholder="Search properties…" />
        <select
          value={typeFilter}
          onChange={e => setTypeFilter(e.target.value)}
          className="h-9 px-3 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
        >
          <option value="">All types</option>
          {PROPERTY_TYPES.map(t => <option key={t} value={t}>{capitalize(t)}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No Properties Yet"
          subtitle="Add your first property to get started"
          action="Add Property"
          onAction={() => openModal('property')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(p => {
            const stats = getStats(p.id);
            const occ   = stats.total > 0 ? Math.round((stats.occupied / stats.total) * 100) : 0;
            return (
              <div
                key={p.id}
                className="bg-white rounded-xl border border-slate-200 shadow-sm hover:border-teal-300 hover:shadow-md transition-all cursor-pointer"
                onClick={() => navigate('properties:detail', { id: p.id })}
              >
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                      <Building2 size={20} className="text-blue-600" />
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={e => { e.stopPropagation(); openModal('property', p); }}
                        className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
                      ><Pencil size={14} /></button>
                      <button
                        onClick={e => { e.stopPropagation(); openModal('deleteProperty', p); }}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                      ><Trash2 size={14} /></button>
                    </div>
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-0.5">{p.name}</h3>
                  <div className="flex items-center gap-1 text-slate-500 text-sm mb-3">
                    <MapPin size={12} /><span>{p.city || p.address}</span>
                  </div>
                  <Badge status={p.propertyType} label={capitalize(p.propertyType)} className="mb-4" />
                  <div className="grid grid-cols-5 gap-2 pt-3 border-t border-slate-100">
                    <div className="text-center">
                      <div className="text-base font-bold text-slate-800">{stats.total}</div>
                      <div className="text-[10px] text-slate-500 leading-tight">Units</div>
                    </div>
                    <div className="text-center">
                      <div className={`text-base font-bold ${occ >= 80 ? 'text-green-600' : occ >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                        {stats.occupied}/{stats.total}
                      </div>
                      <div className="text-[10px] text-slate-500 leading-tight">Occupied</div>
                    </div>
                    <div className="text-center">
                      <div className="text-base font-bold text-emerald-600 truncate">{fmtCurrency(stats.revenue, settings)}</div>
                      <div className="text-[10px] text-slate-500 leading-tight">Revenue</div>
                    </div>
                    <div className="text-center">
                      <div className={`text-base font-bold ${stats.openMaint > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
                        {stats.openMaint || '—'}
                      </div>
                      <div className="text-[10px] text-slate-500 leading-tight">Maint.</div>
                    </div>
                    <div className="text-center">
                      <div className="text-base font-bold text-slate-800">{stats.activeLeases}</div>
                      <div className="text-[10px] text-slate-500 leading-tight">Leases</div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
