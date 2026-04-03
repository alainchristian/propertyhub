import React from 'react';
import { useApp } from '../store/AppContext';

import Dashboard from '../pages/Dashboard';
import PropertiesPage  from '../pages/properties/PropertiesPage';
import PropertyDetail  from '../pages/properties/PropertyDetail';
import UnitsPage       from '../pages/units/UnitsPage';
import UnitDetail      from '../pages/units/UnitDetail';
import TenantsPage     from '../pages/tenants/TenantsPage';
import TenantDetail    from '../pages/tenants/TenantDetail';
import LeasesPage      from '../pages/leases/LeasesPage';
import LeaseDetail     from '../pages/leases/LeaseDetail';
import PaymentsPage    from '../pages/payments/PaymentsPage';
import MaintenancePage from '../pages/maintenance/MaintenancePage';
import ReportsPage     from '../pages/ReportsPage';
import SettingsPage    from '../pages/SettingsPage';

export function PageContent() {
  const { nav } = useApp();
  const { page } = nav;

  switch (page) {
    case 'dashboard':          return <Dashboard />;
    case 'properties':         return <PropertiesPage />;
    case 'properties:detail':  return <PropertyDetail />;
    case 'units':              return <UnitsPage />;
    case 'units:detail':       return <UnitDetail />;
    case 'tenants':            return <TenantsPage />;
    case 'tenants:detail':     return <TenantDetail />;
    case 'leases':             return <LeasesPage />;
    case 'leases:detail':      return <LeaseDetail />;
    case 'payments':           return <PaymentsPage />;
    case 'maintenance':        return <MaintenancePage />;
    case 'reports':            return <ReportsPage />;
    case 'settings':           return <SettingsPage />;
    default:                   return <Dashboard />;
  }
}
