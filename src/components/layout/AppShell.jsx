import React, { useState } from 'react';
import { Menu, Building2, Bell } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { today } from '../../utils/helpers';
import { Sidebar } from './Sidebar';
import { Toast } from '../ui/Toast';
import { ModalManager } from '../modals/ModalManager';
import { PageContent } from '../../router/PageContent';

const PAGE_TITLES = {
  dashboard:   'Dashboard',
  properties:  'Properties',
  units:       'Units',
  tenants:     'Tenants',
  leases:      'Leases',
  payments:    'Payments',
  maintenance: 'Maintenance',
  reports:     'Reports',
  settings:    'Settings',
};

export function AppShell() {
  const { state, nav } = useApp();
  const [collapsed, setCollapsed] = useState(false);

  const todayStr = today();
  const overdueCount = state.loaded
    ? state.payments.filter(p => p.status === 'pending' && p.dueDate < todayStr).length
    : 0;

  const pageKey   = nav.page.split(':')[0];
  const pageTitle = PAGE_TITLES[pageKey] ?? 'PropertyHub';

  if (!state.loaded) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl bg-teal-500 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Building2 size={24} className="text-white" />
          </div>
          <div className="text-slate-500">Loading PropertyHub…</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar collapsed={collapsed} />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="h-16 bg-white border-b border-slate-200 shadow-sm flex items-center px-6 flex-shrink-0">
          {/* Left: hamburger + divider + page title */}
          <button
            onClick={() => setCollapsed(c => !c)}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
          >
            <Menu size={20} />
          </button>
          <div className="w-px h-6 bg-slate-200 mx-3" />
          <span className="text-sm font-semibold text-slate-700 tracking-tight">{pageTitle}</span>

          {/* Right: bell + divider + avatar */}
          <div className="ml-auto flex items-center gap-2">
            {/* Bell with overdue badge */}
            <button className="relative p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
              <Bell size={18} />
              {overdueCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none">
                  {overdueCount > 9 ? '9+' : overdueCount}
                </span>
              )}
            </button>

            <div className="w-px h-6 bg-slate-200 mx-1" />

            {/* User avatar */}
            <div className="flex items-center gap-2 pl-1">
              <div className="w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs font-bold">PM</span>
              </div>
              <span className="text-sm text-slate-600 font-medium hidden sm:block">Property Manager</span>
            </div>
          </div>
        </div>

        {/* Scrollable main content */}
        <main className="flex-1 overflow-y-auto p-6">
          <PageContent />
        </main>
      </div>

      <ModalManager />
      <Toast />
    </div>
  );
}
