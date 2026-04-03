import React, { useState, useMemo } from 'react';
import { CreditCard } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { fmtCurrency, fmtDate, capitalize, today } from '../../utils/helpers';
import { PageHeader } from '../../components/ui/PageHeader';
import { SearchInput } from '../../components/ui/SearchInput';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { Select } from '../../components/ui/Forms';
import { DateRangeFilter } from '../../components/ui/DateRangeFilter';

const ALL_RANGE = { from: '2000-01-01', to: '2099-12-31' };

export default function PaymentsPage() {
  const { state, openModal } = useApp();
  const { payments, leases, tenants, units, properties, settings } = state;
  const [search, setSearch]       = useState('');
  const [statusFilter, setStatus] = useState('');
  const [dateRange, setDateRange] = useState(ALL_RANGE);
  const todayStr = today();

  const enriched = useMemo(() => payments.map(p => {
    const lease  = leases.find(l => l.id === p.leaseId);
    const tenant = lease ? tenants.find(t => t.id === lease.tenantId) : null;
    const unit   = lease ? units.find(u => u.id === lease.unitId) : null;
    const prop   = unit ? properties.find(pr => pr.id === unit.propertyId) : null;
    const isOverdue = p.status === 'pending' && p.dueDate < todayStr;
    return { ...p, lease, tenant, unit, prop, isOverdue };
  }), [payments, leases, tenants, units, properties, todayStr]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    const { from, to } = dateRange;
    return enriched
      .filter(p => {
        if (!statusFilter) return true;
        if (statusFilter === 'overdue') return p.isOverdue;
        return p.status === statusFilter && !p.isOverdue;
      })
      .filter(p => {
        // For paid: filter by paidDate; for others: filter by dueDate
        const dateField = p.status === 'paid' ? p.paidDate : p.dueDate;
        if (!dateField) return true;
        return dateField >= from && dateField <= to;
      })
      .filter(p => !q
        || `${p.tenant?.firstName} ${p.tenant?.lastName}`.toLowerCase().includes(q)
        || (p.prop?.name ?? '').toLowerCase().includes(q)
        || (p.unit?.unitNumber ?? '').toLowerCase().includes(q)
      )
      .sort((a, b) => b.dueDate.localeCompare(a.dueDate));
  }, [enriched, search, statusFilter, dateRange]);

  const overdue = enriched.filter(p => p.isOverdue);
  const pendingIds = filtered.filter(p => p.status === 'pending' || p.isOverdue).map(p => p.id);

  const kpis = useMemo(() => {
    const { from, to } = dateRange;
    const inRange = (p) => {
      const dateField = p.status === 'paid' ? p.paidDate : p.dueDate;
      if (!dateField) return false;
      return dateField >= from && dateField <= to;
    };
    const paid    = enriched.filter(p => p.status === 'paid' && inRange(p)).reduce((s, p) => s + p.amount, 0);
    const pending = enriched.filter(p => p.status === 'pending' && !p.isOverdue && inRange(p)).reduce((s, p) => s + p.amount, 0);
    const overdueAmt = enriched.filter(p => p.isOverdue && inRange(p)).reduce((s, p) => s + p.amount, 0);
    return { paid, pending, overdueAmt };
  }, [enriched, dateRange]);

  return (
    <div>
      <PageHeader
        title="Payments"
        subtitle={`${payments.length} records`}
        actions={
          pendingIds.length > 0
            ? <Button variant="secondary" onClick={() => openModal('bulkMarkPaid', { paymentIds: pendingIds })}>Bulk Mark Paid</Button>
            : null
        }
      />

      {/* Date range filter */}
      <div className="mb-4">
        <DateRangeFilter value={dateRange} onChange={setDateRange} />
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Total Paid</div>
          <div className="text-2xl font-bold text-emerald-600">{fmtCurrency(kpis.paid, settings)}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Pending</div>
          <div className="text-2xl font-bold text-amber-600">{fmtCurrency(kpis.pending, settings)}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Overdue</div>
          <div className={`text-2xl font-bold ${kpis.overdueAmt > 0 ? 'text-red-600' : 'text-slate-400'}`}>
            {fmtCurrency(kpis.overdueAmt, settings)}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="flex-1">
          <SearchInput value={search} onChange={setSearch} placeholder="Search by tenant, property, or unit…" />
        </div>
        <Select value={statusFilter} onChange={e => setStatus(e.target.value)} className="sm:w-44">
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="overdue">Overdue</option>
          <option value="paid">Paid</option>
          <option value="partial">Partial</option>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={CreditCard} title="No Payments Found" subtitle="Payments are auto-generated when you create leases" />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                {['Tenant', 'Property / Unit', 'Due Date', 'Amount', 'Status', 'Paid Date', 'Method', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(p => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {p.tenant ? `${p.tenant.firstName} ${p.tenant.lastName}` : '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    <div>{p.prop?.name ?? '—'}</div>
                    <div className="text-xs text-slate-400">Unit {p.unit?.unitNumber ?? '—'}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{fmtDate(p.dueDate)}</td>
                  <td className="px-4 py-3 font-semibold">{fmtCurrency(p.amount, settings)}</td>
                  <td className="px-4 py-3"><Badge status={p.isOverdue ? 'overdue' : p.status} /></td>
                  <td className="px-4 py-3 text-slate-500">{p.paidDate ? fmtDate(p.paidDate) : '—'}</td>
                  <td className="px-4 py-3 text-slate-500">{p.method ? capitalize(p.method) : '—'}</td>
                  <td className="px-4 py-3">
                    {p.status !== 'paid' && (
                      <button
                        onClick={() => openModal('recordPayment', { paymentId: p.id, leaseId: p.leaseId })}
                        className="text-teal-600 hover:underline text-xs whitespace-nowrap"
                      >Record →</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
