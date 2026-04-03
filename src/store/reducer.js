import { now } from '../utils/helpers';
import { generatePaymentsForLease } from '../utils/payments';
import { DEFAULT_SETTINGS } from '../constants';

export const initialState = {
  properties:  [],
  units:       [],
  tenants:     [],
  leases:      [],
  payments:    [],
  maintenance: [],
  settings:    { ...DEFAULT_SETTINGS },
  loaded:      false,
};

export function reducer(state, action) {
  switch (action.type) {

    // ── Bootstrap ────────────────────────────────────────────────────────────
    case 'LOAD_DATA':
      return { ...state, ...action.payload, loaded: true };

    // ── Properties ───────────────────────────────────────────────────────────
    case 'ADD_PROPERTY':
      return { ...state, properties: [...state.properties, action.payload] };

    case 'UPDATE_PROPERTY':
      return {
        ...state,
        properties: state.properties.map(p =>
          p.id === action.payload.id ? { ...p, ...action.payload, updatedAt: now() } : p
        ),
      };

    case 'DELETE_PROPERTY': {
      const unitIds   = state.units.filter(u => u.propertyId === action.payload).map(u => u.id);
      const leaseIds  = state.leases.filter(l => unitIds.includes(l.unitId)).map(l => l.id);
      return {
        ...state,
        properties:  state.properties.filter(p => p.id !== action.payload),
        units:       state.units.filter(u => u.propertyId !== action.payload),
        leases:      state.leases.filter(l => !leaseIds.includes(l.id)),
        payments:    state.payments.filter(p => !leaseIds.includes(p.leaseId)),
        maintenance: state.maintenance.filter(m => !unitIds.includes(m.unitId)),
      };
    }

    // ── Units ─────────────────────────────────────────────────────────────────
    case 'ADD_UNIT':
      return { ...state, units: [...state.units, action.payload] };

    case 'UPDATE_UNIT':
      return {
        ...state,
        units: state.units.map(u =>
          u.id === action.payload.id ? { ...u, ...action.payload, updatedAt: now() } : u
        ),
      };

    case 'DELETE_UNIT': {
      const leaseIds = state.leases.filter(l => l.unitId === action.payload).map(l => l.id);
      return {
        ...state,
        units:       state.units.filter(u => u.id !== action.payload),
        leases:      state.leases.filter(l => l.unitId !== action.payload),
        payments:    state.payments.filter(p => !leaseIds.includes(p.leaseId)),
        maintenance: state.maintenance.filter(m => m.unitId !== action.payload),
      };
    }

    // ── Tenants ───────────────────────────────────────────────────────────────
    case 'ADD_TENANT':
      return { ...state, tenants: [...state.tenants, action.payload] };

    case 'UPDATE_TENANT':
      return {
        ...state,
        tenants: state.tenants.map(t =>
          t.id === action.payload.id ? { ...t, ...action.payload, updatedAt: now() } : t
        ),
      };

    case 'DELETE_TENANT':
      return { ...state, tenants: state.tenants.filter(t => t.id !== action.payload) };

    // ── Leases ────────────────────────────────────────────────────────────────
    case 'ADD_LEASE': {
      const newPayments = generatePaymentsForLease(action.payload);
      const units = state.units.map(u =>
        u.id === action.payload.unitId && action.payload.status === 'active'
          ? { ...u, status: 'occupied', updatedAt: now() }
          : u
      );
      return {
        ...state,
        leases:   [...state.leases, action.payload],
        payments: [...state.payments, ...newPayments],
        units,
      };
    }

    case 'UPDATE_LEASE': {
      const updated = {
        ...state.leases.find(l => l.id === action.payload.id),
        ...action.payload,
        updatedAt: now(),
      };
      let units = state.units;
      if (action.payload.status === 'active') {
        units = units.map(u =>
          u.id === updated.unitId ? { ...u, status: 'occupied', updatedAt: now() } : u
        );
      } else if (action.payload.status === 'terminated' || action.payload.status === 'expired') {
        const hasOther = state.leases.some(
          l => l.id !== updated.id && l.unitId === updated.unitId && l.status === 'active'
        );
        if (!hasOther) {
          units = units.map(u =>
            u.id === updated.unitId ? { ...u, status: 'vacant', updatedAt: now() } : u
          );
        }
      }
      return {
        ...state,
        leases: state.leases.map(l => (l.id === action.payload.id ? updated : l)),
        units,
      };
    }

    case 'DELETE_LEASE': {
      const lease = state.leases.find(l => l.id === action.payload);
      let units = state.units;
      if (lease) {
        const hasOther = state.leases.some(
          l => l.id !== action.payload && l.unitId === lease.unitId && l.status === 'active'
        );
        if (!hasOther) {
          units = units.map(u =>
            u.id === lease.unitId ? { ...u, status: 'vacant', updatedAt: now() } : u
          );
        }
      }
      return {
        ...state,
        leases:   state.leases.filter(l => l.id !== action.payload),
        payments: state.payments.filter(p => p.leaseId !== action.payload),
        units,
      };
    }

    // ── Payments ──────────────────────────────────────────────────────────────
    case 'UPDATE_PAYMENT':
      return {
        ...state,
        payments: state.payments.map(p =>
          p.id === action.payload.id ? { ...p, ...action.payload, updatedAt: now() } : p
        ),
      };

    case 'UPDATE_PAYMENTS_BULK':
      return {
        ...state,
        payments: state.payments.map(p =>
          action.payload.ids.includes(p.id)
            ? { ...p, ...action.payload.data, updatedAt: now() }
            : p
        ),
      };

    // ── Maintenance ───────────────────────────────────────────────────────────
    case 'ADD_MAINTENANCE':
      return { ...state, maintenance: [...state.maintenance, action.payload] };

    case 'UPDATE_MAINTENANCE':
      return {
        ...state,
        maintenance: state.maintenance.map(m =>
          m.id === action.payload.id ? { ...m, ...action.payload, updatedAt: now() } : m
        ),
      };

    case 'DELETE_MAINTENANCE':
      return { ...state, maintenance: state.maintenance.filter(m => m.id !== action.payload) };

    // ── Settings ──────────────────────────────────────────────────────────────
    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } };

    default:
      return state;
  }
}
