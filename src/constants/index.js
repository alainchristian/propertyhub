export const PROPERTY_TYPES = [
  'multi-use', 'residential-only', 'commercial-only', 'industrial', 'mixed-use',
];

export const UNIT_TYPES = [
  'residential', 'commercial', 'office', 'warehouse', 'retail', 'mixed-use', 'parking', 'storage',
];

export const UNIT_STATUSES = ['vacant', 'occupied', 'under-maintenance', 'reserved'];

export const LEASE_STATUSES = ['active', 'expired', 'terminated', 'pending'];

export const PAYMENT_STATUSES = ['pending', 'paid', 'overdue', 'partial'];

export const PAYMENT_METHODS = [
  'cash', 'bank-transfer', 'mobile-money', 'check', 'card', 'other',
];

export const MAINT_CATEGORIES = [
  'plumbing', 'electrical', 'hvac', 'structural', 'painting',
  'cleaning', 'security', 'appliance', 'general',
];

export const MAINT_PRIORITIES = ['low', 'medium', 'high', 'urgent'];

export const MAINT_STATUSES = ['open', 'in-progress', 'completed', 'cancelled'];

export const DEFAULT_SETTINGS = {
  currency: 'RWF',
  currencySymbol: 'FRw',
  areaUnit: 'sqm',
  dateFormat: 'DD/MM/YYYY',
  appName: 'PropertyHub',
};
