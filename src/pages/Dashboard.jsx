import React, { useMemo, useState } from 'react';
import {
  AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import {
  Building2, DoorOpen, Users, FileText, CreditCard,
  Wrench, Coins, AlertTriangle, Plus,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { fmtCurrency, fmtDate, daysUntil, today, capitalize } from '../utils/helpers';
import { KpiCard } from '../components/ui/KpiCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export default function Dashboard() {
  const { state, navigate, openModal } = useApp();
  const { properties, units, leases, payments, maintenance, tenants, settings } = state;
  const todayStr = today();
  const [chartPeriod, setChartPeriod] = useState('12m');

  const occupiedUnits   = units.filter(u => u.status === 'occupied').length;
  const occupancyRate   = units.length > 0 ? Math.round((occupiedUnits / units.length) * 100) : 0;
  const activeLeases    = leases.filter(l => l.status === 'active');
  const monthlyRevenue  = activeLeases.reduce((s, l) => s + (l.monthlyRent || 0), 0);
  const overdueCount    = payments.filter(p => p.status === 'pending' && p.dueDate < todayStr).length;
  const openMaint       = maintenance.filter(m => m.status === 'open' || m.status === 'in-progress').length;
  const expiringSoon    = leases.filter(l => { if (l.status !== 'active') return false; const d = daysUntil(l.endDate); return d >= 0 && d <= 30; }).length;

  // Revenue trend: current month vs last month
  const revTrend = useMemo(() => {
    const now = new Date(todayStr);
    const thisMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthStr = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

    const thisMonth = payments
      .filter(p => p.status === 'paid' && p.paidDate?.startsWith(thisMonthStr))
      .reduce((s, p) => s + p.amount, 0);
    const lastMonth = payments
      .filter(p => p.status === 'paid' && p.paidDate?.startsWith(lastMonthStr))
      .reduce((s, p) => s + p.amount, 0);

    if (!lastMonth) return 0;
    return Math.round(((thisMonth - lastMonth) / lastMonth) * 100);
  }, [payments, todayStr]);

  // Overdue trend: current month vs last month
  const overdueLastTrend = useMemo(() => {
    const now = new Date(todayStr);
    const thisMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthStr = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

    const overdueThisMonth = payments.filter(p => p.status === 'pending' && p.dueDate < todayStr && p.dueDate?.startsWith(thisMonthStr)).length;
    const overdueLastMonth = payments.filter(p => p.status === 'pending' && p.dueDate?.startsWith(lastMonthStr)).length;

    if (!overdueLastMonth) return 0;
    return Math.round(((overdueThisMonth - overdueLastMonth) / overdueLastMonth) * 100);
  }, [payments, todayStr]);

  // Revenue chart — last 12 months
  const allRevenueData = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - (11 - i));
      const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label    = d.toLocaleString('default', { month: 'short', year: '2-digit' });
      const revenue  = payments
        .filter(p => p.status === 'paid' && p.paidDate?.startsWith(monthStr))
        .reduce((s, p) => s + (p.amount || 0), 0);
      return { month: label, revenue };
    });
  }, [payments]);

  const revenueData = useMemo(() => {
    const count = chartPeriod === '3m' ? 3 : chartPeriod === '6m' ? 6 : 12;
    return allRevenueData.slice(-count);
  }, [allRevenueData, chartPeriod]);

  // Occupancy donut
  const occupancyData = useMemo(() => {
    const COLOR_MAP = {
      occupied:           '#059669',
      vacant:             '#94a3b8',
      'under-maintenance': '#f97316',
      reserved:           '#3b82f6',
    };
    const counts = {};
    for (const u of units) counts[u.status] = (counts[u.status] || 0) + 1;
    return Object.entries(counts).map(([status, value]) => ({
      name: capitalize(status), value, color: COLOR_MAP[status] ?? '#94a3b8',
    }));
  }, [units]);

  // Recent paid payments with tenant name lookup
  const recentPaid = useMemo(() =>
    payments
      .filter(p => p.status === 'paid' && p.paidDate)
      .sort((a, b) => b.paidDate.localeCompare(a.paidDate))
      .slice(0, 5),
    [payments]
  );

  const getTenantName = useMemo(() => {
    const leaseMap  = Object.fromEntries(leases.map(l => [l.id, l]));
    const tenantMap = Object.fromEntries(tenants.map(t => [t.id, t]));
    return (leaseId) => {
      const lease  = leaseMap[leaseId];
      if (!lease) return null;
      const tenant = tenantMap[lease.tenantId];
      if (!tenant) return null;
      return `${tenant.firstName} ${tenant.lastName}`;
    };
  }, [leases, tenants]);

  return (
    <div>
      {/* Hero row */}
      <div className="flex items-center justify-between pb-5 mb-6 border-b border-slate-100">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Portfolio Overview</h1>
          <p className="text-sm text-slate-400 mt-0.5">{fmtDate(todayStr)}</p>
        </div>
        <Button size="sm" icon={<Plus size={14} />} onClick={() => openModal('property')}>
          Add Property
        </Button>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        <KpiCard icon={Building2}     label="Properties"       value={properties.length}                color="blue"    onClick={() => navigate('properties')} sub={properties.length === 1 ? '1 property' : `${properties.length} total`} />
        <KpiCard icon={DoorOpen}      label="Total Units"      value={units.length}                     color="indigo"  onClick={() => navigate('units')} sub={`${units.filter(u => u.status === 'vacant').length} vacant`} />
        <KpiCard icon={Users}         label="Occupancy"        value={`${occupancyRate}%`}              color={occupancyRate >= 80 ? 'green' : occupancyRate >= 50 ? 'amber' : 'red'} sub={`${occupiedUnits}/${units.length} occupied`} />
        <KpiCard icon={Coins}         label="Monthly Revenue"  value={fmtCurrency(monthlyRevenue, settings)} color="emerald" sub={`${activeLeases.length} active leases`} trend={{ pct: revTrend }} />
        <KpiCard icon={AlertTriangle} label="Overdue Payments" value={overdueCount}                     color={overdueCount > 0 ? 'red' : 'green'} onClick={() => navigate('payments')} sub={overdueCount === 0 ? 'All up to date' : 'Needs attention'} trend={{ pct: overdueLastTrend }} />
        <KpiCard icon={Wrench}        label="Open Requests"    value={openMaint}                        color={openMaint > 0 ? 'amber' : 'green'} onClick={() => navigate('maintenance')} sub={openMaint === 0 ? 'All resolved' : 'Pending review'} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Revenue chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-slate-400 font-medium mb-1">Revenue Analytics</p>
              <h3 className="text-base font-semibold text-slate-800">Collected Payments</h3>
            </div>
            <div className="flex gap-1">
              {['3m', '6m', '12m'].map(p => (
                <button
                  key={p}
                  onClick={() => setChartPeriod(p)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                    chartPeriod === p
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  {p.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenueData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#0d9488" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v =>
                v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : v >= 1_000 ? `${(v / 1_000).toFixed(0)}K` : v
              } />
              <Tooltip formatter={v => [fmtCurrency(v, { currencySymbol: settings.currencySymbol }), 'Revenue']} />
              <Area type="monotone" dataKey="revenue" stroke="#0d9488" strokeWidth={2} fill="url(#revGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Occupancy donut */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <p className="text-[10px] uppercase tracking-widest text-slate-400 font-medium mb-1">Unit Distribution</p>
          <h3 className="text-base font-semibold text-slate-800 mb-4">Status Breakdown</h3>
          {occupancyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={occupancyData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value">
                  {occupancyData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip />
                <Legend iconSize={10} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[220px] text-slate-400 text-sm">No units yet</div>
          )}
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent payments */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h3 className="text-base font-semibold text-slate-800">Recent Payments</h3>
            <button onClick={() => navigate('payments')} className="text-sm text-teal-600 hover:underline">View all</button>
          </div>
          <div className="divide-y divide-slate-50">
            {recentPaid.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-8">No payments recorded yet</p>
            ) : recentPaid.map(p => {
              const tenantName = getTenantName(p.leaseId);
              return (
                <div key={p.id} className="px-5 py-3 flex items-center justify-between hover:bg-slate-50">
                  <div>
                    <div className="text-sm font-medium text-slate-800">
                      {fmtCurrency(p.amount, settings)}
                      {tenantName && <span className="font-normal text-slate-500"> · {tenantName}</span>}
                    </div>
                    <div className="text-xs text-slate-500">{fmtDate(p.paidDate)} · {capitalize(p.method)}</div>
                  </div>
                  <Badge status="paid" />
                </div>
              );
            })}
          </div>
        </div>

        {/* Alerts + Quick Access */}
        <div className="space-y-4">
          {expiringSoon > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3">
              <AlertTriangle size={20} className="text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-medium text-amber-800">{expiringSoon} lease{expiringSoon > 1 ? 's' : ''} expiring soon</div>
                <div className="text-sm text-amber-600 mt-0.5">Review and renew within the next 30 days</div>
                <button onClick={() => navigate('leases')} className="text-sm font-medium text-amber-700 hover:underline mt-1">View leases →</button>
              </div>
            </div>
          )}
          {overdueCount > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex gap-3">
              <CreditCard size={20} className="text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-medium text-red-800">{overdueCount} payment{overdueCount > 1 ? 's' : ''} overdue</div>
                <div className="text-sm text-red-600 mt-0.5">Follow up with tenants on outstanding payments</div>
                <button onClick={() => navigate('payments')} className="text-sm font-medium text-red-700 hover:underline mt-1">View payments →</button>
              </div>
            </div>
          )}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <h3 className="text-base font-semibold text-slate-800 mb-3">Quick Access</h3>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => openModal('property')}  className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-lg border bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 transition-all duration-150"><Building2 size={14} />Add Property</button>
              <button onClick={() => openModal('unit')}      className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-lg border bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100 transition-all duration-150"><DoorOpen size={14} />Add Unit</button>
              <button onClick={() => openModal('tenant')}    className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-lg border bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 transition-all duration-150"><Users size={14} />Add Tenant</button>
              <button onClick={() => openModal('lease')}     className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-lg border bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100 transition-all duration-150"><FileText size={14} />New Lease</button>
              <button onClick={() => openModal('maintenance')} className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-lg border bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100 transition-all duration-150"><Wrench size={14} />Maintenance</button>
              <button onClick={() => navigate('payments')}   className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-lg border bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 transition-all duration-150"><CreditCard size={14} />Payments</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
