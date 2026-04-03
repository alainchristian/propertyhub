# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Repository Is

This is a **skill specification repository** for a property management web application called **PropertyHub**. It contains design documents used to build and iterate on the app as a single-file React artifact (e.g., in Claude.ai artifacts or similar environments).

There is no runnable code here — no `package.json`, no build toolchain. The three `.md` files are the source of truth.

## Reference Files

| File | Purpose |
|---|---|
| `SKILL.md` | Master spec: architecture, feature modules, implementation order, persistence strategy |
| `data-model.md` | Complete field-level schema for all 7 entities, enums, and validation rules |
| `ui-components.md` | Layout shell, component patterns, status badge colors, icon mapping, color system |

**Always re-read these files before generating or modifying the app artifact.**

## Architecture

The app is a **single `.jsx` file** — all components, state, reducers, and storage logic in one artifact.

- **State**: React Context + `useReducer` (global, single store)
- **Persistence**: `window.storage` API exclusively (not `localStorage`). Keys prefixed `pm:` — e.g., `pm:properties`, `pm:units`, `pm:leases`
- **Navigation**: `currentPage` state variable (no react-router)
- **IDs**: `crypto.randomUUID()` on creation
- **Saves**: Debounced 300ms to avoid excessive `window.storage` writes
- **Charts**: Recharts (available in artifact env)
- **Icons**: Lucide React
- **UI components**: shadcn/ui + Tailwind CSS

## Domain Model

```
Owner
 └── Properties (1:many)
      └── Units (1:many)
           ├── Leases (1 active max per unit)
           │    └── Tenant (1:1 per lease)
           ├── Payments (auto-generated monthly on lease creation)
           └── Maintenance Requests
```

Key cascade rules:
- Creating an active lease → sets unit status to `occupied`
- Ending the last active lease on a unit → sets unit to `vacant`
- Deleting a property → warn if it has units; deleting a unit → warn if active lease exists

## Enums (do not invent new values without adding to data-model.md)

- **Unit types**: `residential` | `commercial` | `office` | `warehouse` | `retail` | `mixed-use` | `parking` | `storage`
- **Unit status**: `vacant` | `occupied` | `under-maintenance` | `reserved`
- **Lease status**: `active` | `expired` | `terminated` | `pending`
- **Payment status**: `pending` | `paid` | `overdue` | `partial`
- **Payment methods**: `cash` | `bank-transfer` | `mobile-money` | `check` | `card` | `other`
- **Maintenance category**: `plumbing` | `electrical` | `hvac` | `structural` | `painting` | `cleaning` | `security` | `appliance` | `general`
- **Maintenance priority**: `low` | `medium` | `high` | `urgent`
- **Maintenance status**: `open` | `in-progress` | `completed` | `cancelled`

## Status Badge Colors

| Color | Statuses |
|---|---|
| green-100 / green-800 | active, occupied, paid, completed |
| amber-100 / amber-800 | pending, expiring-soon, partial, medium priority |
| blue-100 / blue-800 | in-progress, reserved, low priority |
| gray-100 / gray-800 | vacant, expired, cancelled |
| red-100 / red-800 | overdue, terminated, urgent priority |
| orange-100 / orange-800 | under-maintenance, high priority |

## Implementation Order (when building from scratch)

1. Data layer: reducer + `window.storage` load/save + all entity types as JSDoc shapes
2. Shell + sidebar navigation (track `currentPage` in state)
3. Dashboard (KPI cards + Recharts revenue/occupancy charts)
4. Properties → Units → Tenants (dependency order)
5. Leases (depends on units + tenants)
6. Payments (auto-generated from leases; overdue = pending + dueDate < today)
7. Maintenance (mostly independent after units)
8. Reports & Analytics (aggregates all data)

## Key Constraints to Enforce

- `unitNumber` must be unique within the same `propertyId`
- No two active leases on the same unit may overlap in date range
- `paymentDayOfMonth` must be 1–28 (not 29–31 to handle short months)
- `endDate` must be strictly after `startDate` on leases
- On first load with no data, offer to populate sample data (2–3 properties, 5–10 units, 3–5 tenants, mixed payment statuses, 2–3 maintenance requests)

## Settings Defaults

Currency: `RWF` / symbol `FRw` · Area unit: `sqm` · Date format: `DD/MM/YYYY` · App name: `PropertyHub`
