import React, { useMemo, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { useApp } from '../store/AppContext';
import { fmtCurrency, fmtDate, today, capitalize } from '../utils/helpers';
import { PageHeader } from '../components/ui/PageHeader';
import { KpiCard } from '../components/ui/KpiCard';
import { DateRangeFilter } from '../components/ui/DateRangeFilter';
import { Coins, AlertTriangle, Users, FileText, Wrench, DoorOpen, Building2 } from 'lucide-react';

const COLORS = ['#0d9488', '#14b8a6', '#2dd4bf', '#99f6e4', '#f59e0b', '#ef4444', '#6366f1', '#a78bfa'];
const ALL_RANGE = { from: '2000-01-01', to: '2099-12-31' };

const TABS = [
  { key: 'financial',   label: 'Financial' },
  { key: 'collections', label: 'Collections' },
  { key: 'occupancy',   label: 'Occupancy' },
  { key: 'leases',      label: 'Leases' },
  { key: 'maintenance', label: 'Maintenance' },
];

export default function ReportsPage() {
  const { state } = useApp();
  const { properties, units, tenants, leases, payments, maintenance, settings } = state;
  const todayStr = today();
  const [tab, setTab] = useState('financial');
  const [dateRange, setDateRange] = useState(ALL_RANGE);
  const { from, to } = dateRange;

  /* ── Helpers ─────────────────────────────────────────────────────── */
  const inRange = (dateStr) => dateStr && dateStr >= from && dateStr <= to;

  /* ── Financial ─────────────────────────────────────────────────── */
  const paidInRange   = useMemo(() => payments.filter(p => p.status === 'paid' && inRange(p.paidDate)), [payments, from, to]);
  const totalRevenue  = paidInRange.reduce((s, p) => s + p.amount, 0);
  const totalMaintCostRange = useMemo(() =>
    maintenance.filter(m => inRange(m.reportedDate)).reduce((s, m) => s + (m.actualCost ?? 0), 0),
    [maintenance, from, to]
  );
  const netIncome     = totalRevenue - totalMaintCostRange;
  const collectionRate = useMemo(() => {
    const total = payments.filter(p => inRange(p.dueDate) || inRange(p.paidDate)).length;
    const paid  = payments.filter(p => p.status === 'paid' && (inRange(p.paidDate) || inRange(p.dueDate))).length;
    return total ? Math.round((paid / total) * 100) : 0;
  }, [payments, from, to]);

  // Monthly stacked bar data (last 12 months intersected with range)
  const monthlyFinancial = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const d = new Date(todayStr);
      d.setMonth(d.getMonth() - (11 - i));
      const monthStr  = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label     = d.toLocaleString('default', { month: 'short', year: '2-digit' });
      if (monthStr < from.slice(0, 7) || monthStr > to.slice(0, 7)) return null;
      const revenue   = payments.filter(p => p.status === 'paid' && p.paidDate?.startsWith(monthStr)).reduce((s, p) => s + p.amount, 0);
      const costs     = maintenance.filter(m => m.reportedDate?.startsWith(monthStr)).reduce((s, m) => s + (m.actualCost ?? 0), 0);
      return { month: label, revenue, costs };
    }).filter(Boolean);
  }, [payments, maintenance, todayStr, from, to]);

  const uncollected = useMemo(() =>
    payments.filter(p => (p.status === 'pending' || p.status === 'overdue') && inRange(p.dueDate)).reduce((s, p) => s + p.amount, 0),
    [payments, from, to]
  );
  const financialPie = [
    { name: 'Revenue', value: totalRevenue, color: '#0d9488' },
    { name: 'Costs', value: totalMaintCostRange, color: '#ef4444' },
    { name: 'Uncollected', value: uncollected, color: '#f59e0b' },
  ].filter(d => d.value > 0);

  /* ── Collections / Aging ────────────────────────────────────────── */
  const overduePayments = useMemo(() => {
    return payments
      .filter(p => p.status === 'pending' && p.dueDate < todayStr && inRange(p.dueDate))
      .map(p => {
        const lease  = leases.find(l => l.id === p.leaseId);
        const tenant = lease ? tenants.find(t => t.id === lease.tenantId) : null;
        const unit   = lease ? units.find(u => u.id === lease.unitId) : null;
        const prop   = unit ? properties.find(pr => pr.id === unit.propertyId) : null;
        const days   = Math.ceil((new Date(todayStr) - new Date(p.dueDate)) / 86400000);
        return { ...p, tenant, unit, prop, daysOverdue: days };
      })
      .sort((a, b) => b.daysOverdue - a.daysOverdue);
  }, [payments, leases, tenants, units, properties, todayStr, from, to]);

  const totalOverdue = overduePayments.reduce((s, p) => s + p.amount, 0);
  const avgDaysOverdue = overduePayments.length
    ? Math.round(overduePayments.reduce((s, p) => s + p.daysOverdue, 0) / overduePayments.length)
    : 0;
  const onTimePayments = payments.filter(p => p.status === 'paid' && inRange(p.paidDate)).length;
  const totalPaymentsInRange = payments.filter(p => inRange(p.dueDate) || inRange(p.paidDate)).length;
  const onTimeRate = totalPaymentsInRange ? Math.round((onTimePayments / totalPaymentsInRange) * 100) : 0;

  const agingTiers = [
    { label: '1–30 days',  min: 1,  max: 30,  rowClass: 'bg-amber-50' },
    { label: '31–60 days', min: 31, max: 60,  rowClass: 'bg-orange-50' },
    { label: '61–90 days', min: 61, max: 90,  rowClass: 'bg-red-50' },
    { label: '90+ days',   min: 91, max: Infinity, rowClass: 'bg-red-100' },
  ];

  /* ── Occupancy ──────────────────────────────────────────────────── */
  const occupied  = units.filter(u => u.status === 'occupied').length;
  const vacant    = units.filter(u => u.status === 'vacant').length;
  const occupancy = units.length ? Math.round((occupied / units.length) * 100) : 0;
  const unitStatusData = useMemo(() => {
    const counts = {};
    units.forEach(u => { counts[u.status] = (counts[u.status] ?? 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name: capitalize(name), value }));
  }, [units]);

  const propertyStats = useMemo(() => properties.map(prop => {
    const propUnits    = units.filter(u => u.propertyId === prop.id);
    const propOccupied = propUnits.filter(u => u.status === 'occupied').length;
    const pct          = propUnits.length ? Math.round((propOccupied / propUnits.length) * 100) : 0;
    const activeLeaseList = leases.filter(l => l.status === 'active' && propUnits.some(u => u.id === l.unitId));
    const revenue      = activeLeaseList.reduce((s, l) => s + (l.monthlyRent || 0), 0);
    const openMaint    = maintenance.filter(m =>
      (m.status === 'open' || m.status === 'in-progress') && propUnits.some(u => u.id === m.unitId)
    ).length;
    return { prop, propUnits, propOccupied, pct, revenue, openMaint };
  }), [properties, units, leases, maintenance]);

  /* ── Leases ─────────────────────────────────────────────────────── */
  const activeLeases   = leases.filter(l => l.status === 'active');
  const avgRent = activeLeases.length
    ? Math.round(activeLeases.reduce((s, l) => s + l.monthlyRent, 0) / activeLeases.length)
    : 0;
  const expiringLeases = activeLeases.filter(l => {
    const d = Math.ceil((new Date(l.endDate) - new Date(todayStr)) / 86400000);
    return d >= 0 && d <= 30;
  });

  // Leases expiring per month for next 12 months
  const expiryByMonth = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const d = new Date(todayStr);
      d.setMonth(d.getMonth() + i);
      const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label    = d.toLocaleString('default', { month: 'short', year: '2-digit' });
      const count    = activeLeases.filter(l => l.endDate?.startsWith(monthStr)).length;
      const daysAhead = i * 30;
      return { month: label, count, isNear: daysAhead <= 60 };
    });
  }, [activeLeases, todayStr]);

  // All active leases with days left, sorted
  const leaseExpiry = useMemo(() =>
    activeLeases.map(l => {
      const tenant = tenants.find(t => t.id === l.tenantId);
      const unit   = units.find(u => u.id === l.unitId);
      const prop   = unit ? properties.find(p => p.id === unit.propertyId) : null;
      const days   = Math.ceil((new Date(l.endDate) - new Date(todayStr)) / 86400000);
      return { ...l, tenant, unit, prop, daysLeft: days };
    }).sort((a, b) => a.daysLeft - b.daysLeft),
    [activeLeases, tenants, units, properties, todayStr]
  );

  /* ── Maintenance ────────────────────────────────────────────────── */
  const maintInRange = useMemo(() =>
    maintenance.filter(m => inRange(m.reportedDate)),
    [maintenance, from, to]
  );
  const openMaint       = maintInRange.filter(m => m.status === 'open').length;
  const inProgressMaint = maintInRange.filter(m => m.status === 'in-progress').length;
  const resolvedMaint   = maintInRange.filter(m => m.status === 'completed').length;
  const totalCostRange  = maintInRange.reduce((s, m) => s + (m.actualCost ?? 0), 0);

  const maintByCat = useMemo(() => {
    const counts = {};
    maintInRange.forEach(m => { counts[m.category] = (counts[m.category] ?? 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name: capitalize(name), value }));
  }, [maintInRange]);

  const maintCostByProp = useMemo(() => {
    return properties.map(prop => {
      const propUnits = units.filter(u => u.propertyId === prop.id);
      const cost = maintInRange
        .filter(m => propUnits.some(u => u.id === m.unitId))
        .reduce((s, m) => s + (m.actualCost ?? 0), 0);
      return { name: prop.name, cost };
    }).filter(d => d.cost > 0);
  }, [properties, units, maintInRange]);

  const resolvedWithDays = useMemo(() =>
    maintInRange.filter(m => m.status === 'completed' && m.resolvedDate && m.reportedDate).map(m => {
      const unit = units.find(u => u.id === m.unitId);
      const prop = unit ? properties.find(p => p.id === unit.propertyId) : null;
      const days = Math.ceil((new Date(m.resolvedDate) - new Date(m.reportedDate)) / 86400000);
      return { ...m, unit, prop, resolutionDays: days };
    }),
    [maintInRange, units, properties]
  );
  const avgResolutionDays = resolvedWithDays.length
    ? Math.round(resolvedWithDays.reduce((s, m) => s + m.resolutionDays, 0) / resolvedWithDays.length)
    : 0;

  return (
    <div>
      <PageHeader title="Reports & Analytics" subtitle="Portfolio overview" />

      {/* Shared date range filter */}
      <div className="mb-5">
        <DateRangeFilter value={dateRange} onChange={setDateRange} />
      </div>

      {/* Tab Bar */}
      <div className="flex gap-1 mb-6 bg-slate-100 p-1 rounded-xl w-fit">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === t.key ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >{t.label}</button>
        ))}
      </div>

      {/* ── Tab 1: Financial ── */}
      {tab === 'financial' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard icon={Coins}         label="Total Revenue"      value={fmtCurrency(totalRevenue, settings)}       color="emerald" />
            <KpiCard icon={Wrench}        label="Maintenance Costs"  value={fmtCurrency(totalMaintCostRange, settings)} color="red" />
            <KpiCard icon={Coins}         label="Net Income"         value={fmtCurrency(netIncome, settings)}           color={netIncome >= 0 ? 'teal' : 'red'} />
            <KpiCard icon={AlertTriangle} label="Collection Rate"    value={`${collectionRate}%`}                       color={collectionRate >= 80 ? 'green' : 'amber'} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h3 className="font-semibold text-slate-800 mb-4">Revenue vs Costs by Month</h3>
              {monthlyFinancial.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={monthlyFinancial}>
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}K` : v} />
                    <Tooltip formatter={(v, name) => [fmtCurrency(v, settings), capitalize(name)]} />
                    <Legend />
                    <Bar dataKey="revenue" name="Revenue" fill="#0d9488" radius={[4, 4, 0, 0]} stackId={undefined} />
                    <Bar dataKey="costs"   name="Costs"   fill="#ef4444" radius={[4, 4, 0, 0]} stackId={undefined} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[260px] text-slate-400 text-sm">No data in selected range</div>
              )}
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h3 className="font-semibold text-slate-800 mb-4">Revenue Breakdown</h3>
              {financialPie.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={financialPie} dataKey="value" cx="50%" cy="50%" outerRadius={85} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                      {financialPie.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Pie>
                    <Tooltip formatter={(v) => fmtCurrency(v, settings)} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[260px] text-slate-400 text-sm">No financial data</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Tab 2: Collections / Aging ── */}
      {tab === 'collections' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard icon={AlertTriangle} label="Total Overdue"    value={fmtCurrency(totalOverdue, settings)}    color="red" />
            <KpiCard icon={AlertTriangle} label="Overdue Count"    value={overduePayments.length}                 color={overduePayments.length > 0 ? 'red' : 'green'} />
            <KpiCard icon={AlertTriangle} label="Avg Days Overdue" value={`${avgDaysOverdue}d`}                   color="amber" />
            <KpiCard icon={Coins}         label="On-time Rate"     value={`${onTimeRate}%`}                       color={onTimeRate >= 80 ? 'green' : 'amber'} />
          </div>

          {overduePayments.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm text-center">
              <AlertTriangle size={40} className="text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">No overdue payments in selected range</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              {agingTiers.map(tier => {
                const tierItems = overduePayments.filter(p => p.daysOverdue >= tier.min && p.daysOverdue <= tier.max);
                if (tierItems.length === 0) return null;
                return (
                  <div key={tier.label}>
                    <div className="px-5 py-2 bg-slate-50 border-b border-t border-slate-200 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">{tier.label}</span>
                      <span className="text-xs text-slate-500">{tierItems.length} payment{tierItems.length > 1 ? 's' : ''} · {fmtCurrency(tierItems.reduce((s, p) => s + p.amount, 0), settings)}</span>
                    </div>
                    <table className="w-full text-sm">
                      <tbody>
                        {tierItems.map(p => (
                          <tr key={p.id} className={`${tier.rowClass} border-b border-slate-100`}>
                            <td className="px-5 py-2.5 font-medium text-slate-900 w-1/4">
                              {p.tenant ? `${p.tenant.firstName} ${p.tenant.lastName}` : '—'}
                            </td>
                            <td className="px-4 py-2.5 text-slate-600 w-1/4">
                              <div>{p.prop?.name ?? '—'}</div>
                              <div className="text-xs text-slate-400">Unit {p.unit?.unitNumber ?? '—'}</div>
                            </td>
                            <td className="px-4 py-2.5 text-slate-600 w-1/6">{fmtDate(p.dueDate)}</td>
                            <td className="px-4 py-2.5 font-semibold w-1/6">{fmtCurrency(p.amount, settings)}</td>
                            <td className="px-4 py-2.5 font-semibold text-red-600 w-1/6">{p.daysOverdue}d overdue</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── Tab 3: Occupancy & Properties ── */}
      {tab === 'occupancy' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard icon={DoorOpen}   label="Total Units" value={units.length}      color="indigo" />
            <KpiCard icon={DoorOpen}   label="Occupied"    value={occupied}           color="green" />
            <KpiCard icon={DoorOpen}   label="Occupancy"   value={`${occupancy}%`}    color={occupancy >= 80 ? 'green' : occupancy >= 50 ? 'amber' : 'red'} />
            <KpiCard icon={DoorOpen}   label="Vacant"      value={vacant}             color={vacant > 0 ? 'amber' : 'green'} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h3 className="font-semibold text-slate-800 mb-4">Unit Status Distribution</h3>
              {unitStatusData.length > 0 ? (
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={unitStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                      {unitStatusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[240px] text-slate-400 text-sm">No units</div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 font-semibold text-slate-800">Per-Property Overview</div>
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    {['Property', 'Units', 'Occupied', 'Occupancy', 'Revenue', 'Open Maint'].map(h => (
                      <th key={h} className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {propertyStats.map(({ prop, propUnits, propOccupied, pct, revenue, openMaint }) => (
                    <tr key={prop.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{prop.name}</td>
                      <td className="px-4 py-3 text-slate-600">{propUnits.length}</td>
                      <td className="px-4 py-3 text-slate-600">{propOccupied}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-teal-500 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                          <span className={`text-xs font-semibold w-10 ${pct >= 80 ? 'text-green-600' : pct >= 50 ? 'text-amber-600' : 'text-red-600'}`}>{pct}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-emerald-600 font-medium">{fmtCurrency(revenue, settings)}</td>
                      <td className="px-4 py-3">
                        <span className={openMaint > 0 ? 'text-amber-600 font-medium' : 'text-slate-400'}>{openMaint || '—'}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── Tab 4: Leases & Tenants ── */}
      {tab === 'leases' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard icon={FileText} label="Active Leases"      value={activeLeases.length}                  color="teal" />
            <KpiCard icon={Users}    label="Total Tenants"      value={tenants.length}                       color="blue" />
            <KpiCard icon={FileText} label="Expiring ≤30d"      value={expiringLeases.length}               color={expiringLeases.length > 0 ? 'amber' : 'green'} />
            <KpiCard icon={Coins}    label="Avg Monthly Rent"   value={fmtCurrency(avgRent, settings)}      color="emerald" />
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-4">Leases Expiring — Next 12 Months</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={expiryByMonth}>
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" name="Leases Expiring" radius={[4, 4, 0, 0]}>
                  {expiryByMonth.map((d, i) => (
                    <Cell key={i} fill={d.isNear ? '#f59e0b' : '#0d9488'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="flex gap-4 mt-2 text-xs text-slate-500">
              <span><span className="inline-block w-3 h-3 rounded-sm bg-amber-400 mr-1" />Within 60 days</span>
              <span><span className="inline-block w-3 h-3 rounded-sm bg-teal-500 mr-1" />Later</span>
            </div>
          </div>

          {leaseExpiry.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 font-semibold text-slate-800">All Active Leases — Expiry</div>
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    {['Tenant', 'Property / Unit', 'Monthly Rent', 'End Date', 'Days Left'].map(h => (
                      <th key={h} className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {leaseExpiry.map(l => (
                    <tr key={l.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{l.tenant ? `${l.tenant.firstName} ${l.tenant.lastName}` : '—'}</td>
                      <td className="px-4 py-3 text-slate-600">
                        <div>{l.prop?.name ?? '—'}</div>
                        <div className="text-xs text-slate-400">Unit {l.unit?.unitNumber ?? '—'}</div>
                      </td>
                      <td className="px-4 py-3 text-emerald-600 font-medium">{fmtCurrency(l.monthlyRent, settings)}</td>
                      <td className="px-4 py-3 text-slate-600">{fmtDate(l.endDate)}</td>
                      <td className="px-4 py-3">
                        <span className={`font-semibold ${l.daysLeft <= 0 ? 'text-red-600' : l.daysLeft <= 30 ? 'text-amber-600' : l.daysLeft <= 60 ? 'text-orange-500' : 'text-slate-600'}`}>
                          {l.daysLeft <= 0 ? `${Math.abs(l.daysLeft)}d ago` : `${l.daysLeft}d`}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── Tab 5: Maintenance ── */}
      {tab === 'maintenance' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard icon={Wrench} label="Open"        value={openMaint}                          color={openMaint > 0 ? 'amber' : 'green'} />
            <KpiCard icon={Wrench} label="In Progress" value={inProgressMaint}                    color="blue" />
            <KpiCard icon={Wrench} label="Resolved"    value={resolvedMaint}                      color="green" />
            <KpiCard icon={Coins}  label="Total Cost"  value={fmtCurrency(totalCostRange, settings)} color="red" />
          </div>

          {avgResolutionDays > 0 && (
            <div className="bg-teal-50 border border-teal-200 rounded-xl px-5 py-3 text-sm text-teal-800">
              Avg resolution time: <strong>{avgResolutionDays} days</strong>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h3 className="font-semibold text-slate-800 mb-4">Requests by Category</h3>
              {maintByCat.length > 0 ? (
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={maintByCat} layout="vertical">
                    <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                    <YAxis dataKey="name" type="category" width={90} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="value" name="Requests" fill="#0d9488" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[240px] text-slate-400 text-sm">No data</div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h3 className="font-semibold text-slate-800 mb-4">Cost by Property</h3>
              {maintCostByProp.length > 0 ? (
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={maintCostByProp} layout="vertical">
                    <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}K` : v} />
                    <YAxis dataKey="name" type="category" width={90} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v) => fmtCurrency(v, settings)} />
                    <Bar dataKey="cost" name="Cost" fill="#ef4444" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[240px] text-slate-400 text-sm">No cost data</div>
              )}
            </div>
          </div>

          {resolvedWithDays.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 font-semibold text-slate-800">Resolved Requests</div>
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    {['Title', 'Property / Unit', 'Category', 'Reported', 'Resolved', 'Days', 'Cost'].map(h => (
                      <th key={h} className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {resolvedWithDays.map(m => (
                    <tr key={m.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{m.title}</td>
                      <td className="px-4 py-3 text-slate-600">
                        <div>{m.prop?.name ?? '—'}</div>
                        <div className="text-xs text-slate-400">Unit {m.unit?.unitNumber ?? '—'}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-500">{capitalize(m.category)}</td>
                      <td className="px-4 py-3 text-slate-500">{fmtDate(m.reportedDate)}</td>
                      <td className="px-4 py-3 text-slate-500">{fmtDate(m.resolvedDate)}</td>
                      <td className="px-4 py-3 font-medium text-slate-700">{m.resolutionDays}d</td>
                      <td className="px-4 py-3 text-slate-700">{m.actualCost ? fmtCurrency(m.actualCost, settings) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
