import React, { useState, useMemo } from 'react';
import { Plus, Eye, Pencil, Trash2 } from 'lucide-react';
import { DoorOpen } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { fmtCurrency, capitalize } from '../../utils/helpers';
import { UNIT_TYPES, UNIT_STATUSES } from '../../constants';
import { PageHeader } from '../../components/ui/PageHeader';
import { SearchInput } from '../../components/ui/SearchInput';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';

export default function UnitsPage() {
  const { state, navigate, openModal } = useApp();
  const { units, properties, leases, settings } = state;
  const [search,       setSearch]       = useState('');
  const [propFilter,   setPropFilter]   = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter,   setTypeFilter]   = useState('');

  const filtered = useMemo(() =>
    units.filter(u => {
      const prop = properties.find(p => p.id === u.propertyId);
      const q = search.toLowerCase();
      const matchSearch = !q || u.unitNumber.toLowerCase().includes(q) || (prop?.name ?? '').toLowerCase().includes(q);
      return matchSearch
        && (!propFilter   || u.propertyId === propFilter)
        && (!statusFilter || u.status     === statusFilter)
        && (!typeFilter   || u.unitType   === typeFilter);
    }),
    [units, properties, search, propFilter, statusFilter, typeFilter]
  );

  return (
    <div>
      <PageHeader
        title="Units"
        subtitle={`${units.length} units across ${properties.length} properties`}
        actions={<Button icon={<Plus size={16} />} onClick={() => openModal('unit')}>Add Unit</Button>}
      />

      <div className="flex flex-wrap gap-3 mb-5">
        <SearchInput value={search} onChange={setSearch} placeholder="Search units…" />
        <select value={propFilter}   onChange={e => setPropFilter(e.target.value)}   className="h-9 px-3 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
          <option value="">All properties</option>
          {properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="h-9 px-3 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
          <option value="">All statuses</option>
          {UNIT_STATUSES.map(s => <option key={s} value={s}>{capitalize(s)}</option>)}
        </select>
        <select value={typeFilter}   onChange={e => setTypeFilter(e.target.value)}   className="h-9 px-3 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
          <option value="">All types</option>
          {UNIT_TYPES.map(t => <option key={t} value={t}>{capitalize(t)}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={DoorOpen} title="No Units Found" subtitle="Add units to your properties"
          action="Add Unit" onAction={() => openModal('unit')} />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>{['Unit #', 'Property', 'Type', 'Floor', 'Rent', 'Status', 'Actions'].map(h =>
                <th key={h} className="px-4 py-3 text-left font-medium text-slate-600 text-xs uppercase tracking-wide">{h}</th>
              )}</tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(u => {
                const prop = properties.find(p => p.id === u.propertyId);
                const al   = leases.find(l => l.unitId === u.id && l.status === 'active');
                return (
                  <tr key={u.id} className="hover:bg-slate-50 cursor-pointer"
                    onClick={() => navigate('units:detail', { id: u.id })}>
                    <td className="px-4 py-3 font-medium text-slate-900">{u.unitNumber}</td>
                    <td className="px-4 py-3 text-slate-600">{prop?.name ?? '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{capitalize(u.unitType)}</td>
                    <td className="px-4 py-3 text-slate-600">{u.floor ?? '—'}</td>
                    <td className="px-4 py-3">{fmtCurrency(al ? al.monthlyRent : u.baseRent, settings)}</td>
                    <td className="px-4 py-3"><Badge status={u.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button onClick={e => { e.stopPropagation(); navigate('units:detail', { id: u.id }); }} className="p-1 text-slate-400 hover:text-teal-600"><Eye size={14} /></button>
                        <button onClick={e => { e.stopPropagation(); openModal('unit', u); }}       className="p-1 text-slate-400 hover:text-slate-600"><Pencil size={14} /></button>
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
