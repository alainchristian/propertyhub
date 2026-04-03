import React from 'react';
import {
  LayoutDashboard, Building2, DoorOpen, Users, FileText,
  CreditCard, Wrench, BarChart3, Settings,
} from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { daysUntil, today } from '../../utils/helpers';

const NAV_ITEMS = [
  { id: 'dashboard',   label: 'Dashboard',   icon: LayoutDashboard },
  { id: 'properties',  label: 'Properties',  icon: Building2 },
  { id: 'units',       label: 'Units',       icon: DoorOpen },
  { id: 'tenants',     label: 'Tenants',     icon: Users },
  { id: 'leases',      label: 'Leases',      icon: FileText },
  { id: 'payments',    label: 'Payments',    icon: CreditCard },
  { id: 'maintenance', label: 'Maintenance', icon: Wrench },
  { id: 'reports',     label: 'Reports',     icon: BarChart3 },
];

function useBadges(state) {
  const todayStr = today();
  return {
    payments:    state.payments.filter(p => p.status === 'pending' && p.dueDate < todayStr).length || null,
    leases:      state.leases.filter(l => { const d = daysUntil(l.endDate); return l.status === 'active' && d >= 0 && d <= 30; }).length || null,
    maintenance: state.maintenance.filter(m => m.status === 'open').length || null,
    units:       state.units.filter(u => u.status === 'vacant').length || null,
  };
}

export function Sidebar({ collapsed }) {
  const { nav, navigate, state } = useApp();
  const badges = useBadges(state);
  const currentPage = nav.page.split(':')[0];

  return (
    <div className={`bg-white border-r border-slate-200 flex flex-col flex-shrink-0 transition-all duration-200 ${collapsed ? 'w-16' : 'w-60'}`}>
      {/* Logo */}
      <div className="flex items-center h-16 border-b border-slate-200 px-4">
        {collapsed ? (
          <div className="w-8 h-8 rounded-lg bg-teal-500 ring-2 ring-teal-500/30 flex items-center justify-center mx-auto">
            <Building2 size={16} className="text-white" />
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-teal-500 ring-2 ring-teal-500/30 flex items-center justify-center">
              <Building2 size={16} className="text-white" />
            </div>
            <span className="font-bold tracking-tight text-slate-900 text-sm">{state.settings.appName}</span>
          </div>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 py-4 px-2 space-y-0.5">
        {!collapsed && (
          <p className="text-[10px] uppercase tracking-widest text-slate-400 font-medium px-3 pb-2 pt-1">
            Menu
          </p>
        )}
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const badge  = badges[id];
          const active = currentPage === id;
          return (
            <button
              key={id}
              onClick={() => navigate(id)}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-left
                ${active
                  ? 'bg-teal-50 text-teal-700 border-l-2 border-teal-600'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
              `}
            >
              <Icon size={18} className="flex-shrink-0" />
              {!collapsed && (
                <>
                  <span className="text-sm font-medium flex-1">{label}</span>
                  {badge && (
                    <span className="bg-red-500 text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                      {badge}
                    </span>
                  )}
                </>
              )}
            </button>
          );
        })}
      </nav>

      {/* Settings */}
      <div className="px-2 py-4 border-t border-slate-200">
        <button
          onClick={() => navigate('settings')}
          className={`
            w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors
            ${currentPage === 'settings'
              ? 'bg-teal-50 text-teal-700 border-l-2 border-teal-600'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
          `}
        >
          <Settings size={18} />
          {!collapsed && <span className="text-sm font-medium">Settings</span>}
        </button>
      </div>
    </div>
  );
}
