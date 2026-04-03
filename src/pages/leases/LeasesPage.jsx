import React, { useState, useMemo } from 'react';
import { Plus, FileText } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { fmtCurrency, fmtDate, daysUntil, today } from '../../utils/helpers';
import { PageHeader } from '../../components/ui/PageHeader';
import { SearchInput } from '../../components/ui/SearchInput';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { Select } from '../../components/ui/Forms';

export default function LeasesPage() {
  const { state, navigate, openModal } = useApp();
  const { leases, tenants, units, properties, settings } = state;
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const todayStr = today();

  const enriched = useMemo(() => leases.map(l => {
    const tenant = tenants.find(t => t.id === l.tenantId);
    const unit   = units.find(u => u.id === l.unitId);
    const prop   = unit ? properties.find(p => p.id === unit.propertyId) : null;
    return { ...l, tenant, unit, prop };
  }), [leases, tenants, units, properties]);

  const expiringSoon = enriched.filter(l => l.status === 'active' && daysUntil(l.endDate) <= 30 && daysUntil(l.endDate) >= 0);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return enriched
      .filter(l => !statusFilter || l.status === statusFilter)
      .filter(l => !q
        || `${l.tenant?.firstName} ${l.tenant?.lastName}`.toLowerCase().includes(q)
        || (l.unit?.unitNumber ?? '').toLowerCase().includes(q)
        || (l.prop?.name ?? '').toLowerCase().includes(q)
      )
      .sort((a, b) => b.startDate.localeCompare(a.startDate));
  }, [enriched, search, statusFilter]);

  return (
    <div>
      <PageHeader
        title="Leases"
        subtitle={`${leases.length} total`}
        actions={<Button icon={<Plus size={16} />} onClick={() => openModal('lease')}>New Lease</Button>}
      />

      {expiringSoon.length > 0 && (
        <div className="mb-5 p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <div className="font-semibold text-amber-800 mb-1 text-sm">Leases Expiring Soon</div>
          <div className="flex flex-wrap gap-2">
            {expiringSoon.map(l => (
              <button
                key={l.id}
                onClick={() => navigate('leases:detail', { id: l.id })}
                className="text-xs bg-amber-100 text-amber-800 px-3 py-1 rounded-full hover:bg-amber-200"
              >
                {l.tenant?.firstName} {l.tenant?.lastName} · {daysUntil(l.endDate)}d left
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="flex-1">
          <SearchInput value={search} onChange={setSearch} placeholder="Search by tenant, unit, or property…" />
        </div>
        <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="sm:w-40">
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="expired">Expired</option>
          <option value="terminated">Terminated</option>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={FileText} title="No Leases Found" subtitle="Create a lease to link tenants to units"
          action="New Lease" onAction={() => openModal('lease')} />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                {['Tenant', 'Property / Unit', 'Monthly Rent', 'Start', 'End', 'Status', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(l => {
                const expiring = l.status === 'active' && daysUntil(l.endDate) <= 30 && daysUntil(l.endDate) >= 0;
                return (
                  <tr
                    key={l.id}
                    className="hover:bg-slate-50 cursor-pointer"
                    onClick={() => navigate('leases:detail', { id: l.id })}
                  >
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {l.tenant ? `${l.tenant.firstName} ${l.tenant.lastName}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      <div>{l.prop?.name ?? '—'}</div>
                      <div className="text-xs text-slate-400">Unit {l.unit?.unitNumber ?? '—'}</div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-teal-700">{fmtCurrency(l.monthlyRent, settings)}</td>
                    <td className="px-4 py-3 text-slate-600">{fmtDate(l.startDate)}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {fmtDate(l.endDate)}
                      {expiring && <div className="text-xs text-amber-600 font-medium">{daysUntil(l.endDate)}d left</div>}
                    </td>
                    <td className="px-4 py-3"><Badge status={l.status} /></td>
                    <td className="px-4 py-3">
                      <button
                        onClick={e => { e.stopPropagation(); navigate('leases:detail', { id: l.id }); }}
                        className="text-teal-600 hover:underline text-xs"
                      >View →</button>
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
