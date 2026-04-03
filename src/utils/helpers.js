// ─── ID / timestamp helpers ───────────────────────────────────────────────────

export function newId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export const now = () => new Date().toISOString();

export const today = () => new Date().toISOString().split('T')[0];

// ─── Formatters ───────────────────────────────────────────────────────────────

export function fmtCurrency(amount, settings) {
  if (amount == null || isNaN(amount)) {
    return `${settings?.currencySymbol ?? 'FRw'} 0`;
  }
  return `${settings?.currencySymbol ?? 'FRw'} ${Number(amount).toLocaleString()}`;
}

export function fmtDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-GB');
}

export function daysUntil(dateStr) {
  const d = new Date(dateStr);
  const n = new Date();
  n.setHours(0, 0, 0, 0);
  return Math.round((d - n) / 86_400_000);
}

export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).replace(/-/g, ' ');
}

// ─── Badge color map ──────────────────────────────────────────────────────────

export const BADGE_COLORS = {
  active:               'bg-green-100 text-green-800',
  occupied:             'bg-green-100 text-green-800',
  paid:                 'bg-green-100 text-green-800',
  completed:            'bg-green-100 text-green-800',
  pending:              'bg-amber-100 text-amber-800',
  'expiring-soon':      'bg-amber-100 text-amber-800',
  partial:              'bg-amber-100 text-amber-800',
  medium:               'bg-amber-100 text-amber-800',
  'in-progress':        'bg-blue-100 text-blue-800',
  reserved:             'bg-blue-100 text-blue-800',
  low:                  'bg-blue-100 text-blue-800',
  vacant:               'bg-gray-100 text-gray-700',
  expired:              'bg-gray-100 text-gray-700',
  cancelled:            'bg-gray-100 text-gray-700',
  overdue:              'bg-red-100 text-red-800',
  terminated:           'bg-red-100 text-red-800',
  urgent:               'bg-red-100 text-red-800',
  'under-maintenance':  'bg-orange-100 text-orange-800',
  high:                 'bg-orange-100 text-orange-800',
};
