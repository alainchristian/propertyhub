---
name: property-management
description: >
  Build and iterate on a scalable, production-ready property management web application using React.
  This skill covers the full domain: properties, units (residential, commercial, office, warehouse, etc.),
  tenants, leases, rent/payment tracking, maintenance requests, dashboards, and reporting.
  Use this skill whenever the user mentions property management, rental management, tenant tracking,
  lease management, unit occupancy, rent collection, landlord tools, building management, real estate
  portfolio management, or any related property/unit/tenant workflow — even if they don't explicitly
  say "property management." Also trigger when the user asks to add features, fix bugs, or iterate
  on an existing property management app built with this skill.
---

# Property Management Application Skill

Build a scalable, production-ready web application for managing a real estate portfolio — properties,
units, tenants, leases, payments, and maintenance — with a polished, professional UI.

## Architecture Overview

This app is a **single-page React application** using component-based architecture with persistent
storage. It is designed for a property owner managing multiple properties, each containing multiple
units of varying types.

### Core Domain Model

The data model has six primary entities. Read `references/data-model.md` for the full schema
with all fields, relationships, and validation rules.

```
Owner
 └── Properties (1:many)
      └── Units (1:many)
           ├── Leases (1:many over time, 1 active at most)
           │    └── Tenant (1:1 per lease)
           ├── Payments (1:many, linked to lease)
           └── Maintenance Requests (1:many)
```

Key relationships to enforce:
- A **Property** has a name, address, type (multi-use, residential-only, commercial-only), and metadata.
- A **Unit** belongs to exactly one property. It has a unit number, type (residential, commercial, office, warehouse, retail, mixed-use), floor, area (sqm/sqft), and status (vacant, occupied, under-maintenance).
- A **Lease** ties a tenant to a unit for a date range. Only one lease per unit can be active at a time. A lease has start/end dates, monthly rent, deposit, payment frequency, and status (active, expired, terminated).
- A **Tenant** has contact info, ID documents, emergency contact, and is linked through leases.
- A **Payment** records rent or other charges against a lease. It tracks amount, due date, paid date, method, and status (pending, paid, overdue, partial).
- A **Maintenance Request** is filed against a unit. It has a category (plumbing, electrical, HVAC, structural, general), priority (low, medium, high, urgent), status (open, in-progress, completed, cancelled), description, and cost.

### Tech Stack

| Layer            | Technology                                                  |
|------------------|-------------------------------------------------------------|
| UI Framework     | React (functional components, hooks)                        |
| Styling          | Tailwind CSS utility classes (available in artifact env)    |
| State Management | React Context + useReducer for global state                 |
| Data Persistence | `window.storage` API (key-value, persists across sessions)  |
| Charts/Viz       | Recharts (available in artifact env)                        |
| Icons            | Lucide React (available in artifact env)                    |
| Component Lib    | shadcn/ui (available in artifact env)                       |

**Important**: This runs as a single `.jsx` artifact file. All components, state, and logic live in one file. No localStorage — use `window.storage` exclusively.

## Feature Modules

Build these modules incrementally. Each module should be a self-contained section of the app,
accessible via sidebar or tab navigation.

### 1. Dashboard (Home)
- Portfolio summary cards: total properties, total units, occupancy rate, total monthly revenue, overdue payments count, open maintenance requests.
- Revenue chart (last 12 months) using Recharts.
- Occupancy breakdown by unit type (pie or donut chart).
- Recent activity feed (latest payments, new leases, maintenance updates).
- Quick-action buttons: Add Property, Add Tenant, Record Payment, New Maintenance Request.

### 2. Properties Module
- **List View**: Filterable, searchable table/grid of all properties with key stats (unit count, occupancy, revenue).
- **Detail View**: Property info, list of units with status badges, summary financials.
- **Add/Edit Property**: Form with validation — name (required), address (required), type, description, acquisition date, notes.

### 3. Units Module
- **List View**: All units across all properties, filterable by property, type, status, floor.
- **Detail View**: Unit info, current tenant (if occupied), lease history, payment history, maintenance history.
- **Add/Edit Unit**: Form tied to a property — unit number (unique within property), type (dropdown), floor, area, base rent, status.
- **Status Management**: Visual status indicators. Changing status to "occupied" should prompt lease creation.

### 4. Tenants Module
- **List View**: All tenants, searchable by name/email/phone, filterable by property/unit.
- **Detail View**: Contact info, current lease, payment history, maintenance requests filed.
- **Add/Edit Tenant**: Name (required), email, phone (required), ID number, emergency contact name & phone.
- **Lease Assignment**: When adding a tenant, allow linking to a unit via lease creation.

### 5. Leases Module
- **List View**: All leases, filterable by status (active, expiring soon, expired), property, unit.
- **Expiring Soon Alert**: Highlight leases expiring within 30 days with a warning badge.
- **Detail View**: Full lease terms, tenant info, payment schedule, payment history.
- **Add/Edit Lease**: Unit selection (only vacant units for new leases), tenant selection or inline creation, start/end dates, monthly rent, deposit amount, payment day of month, terms/notes.
- **Terminate/Renew**: Actions to end a lease early or extend it.

### 6. Payments Module
- **List View**: All payments, filterable by status (pending, paid, overdue, partial), date range, property, tenant.
- **Overdue Highlighting**: Payments past due date shown with red status and days-overdue count.
- **Record Payment**: Select lease → auto-fills amount, allow partial payments, record payment method (cash, bank transfer, mobile money, check), payment date, receipt number.
- **Bulk Actions**: Mark multiple payments as paid.
- **Payment Summary**: Monthly totals, collection rate percentage.

### 7. Maintenance Module
- **List View**: All requests, filterable by status, priority, category, property.
- **Kanban View** (optional but recommended): Columns for open → in-progress → completed.
- **Submit Request**: Select unit, category, priority, description, optional cost estimate.
- **Update Request**: Change status, add resolution notes, record actual cost, completion date.
- **Stats**: Average resolution time, requests by category/priority.

### 8. Reports & Analytics
- **Financial Report**: Revenue by property/unit, collection rate, outstanding balances.
- **Occupancy Report**: Occupancy rate over time, vacancy duration averages.
- **Maintenance Report**: Costs by category, average resolution time, trends.
- **Export**: Allow copying report data or printing.

## UI & Design Guidelines

Follow the `frontend-design` skill principles — avoid generic AI aesthetics. Specific guidance:

- **Navigation**: Sidebar with icons (Lucide) + labels. Collapsible on mobile. Active state clearly indicated.
- **Color Palette**: Use a professional, business-appropriate scheme. Suggest a deep navy/slate primary with teal or green accents for positive states (paid, occupied) and warm red/amber for alerts (overdue, urgent). Define as CSS variables.
- **Typography**: Use a distinctive, readable font pair. Import via Google Fonts CDN if needed.
- **Cards & Tables**: Properties and units display well as cards in grid view; payments and leases work better as tables. Offer both where it makes sense.
- **Status Badges**: Consistent color-coded badges across all modules (green=active/paid/occupied, amber=pending/expiring, red=overdue/urgent/vacant, blue=in-progress, gray=expired/cancelled).
- **Empty States**: Every list should have a helpful empty state with an icon and a call-to-action.
- **Responsive**: Must work on desktop and tablet at minimum.
- **Loading States**: Show skeleton loaders while data loads from `window.storage`.

## Data Persistence Strategy

Use `window.storage` with hierarchical keys. All data is personal (shared: false).

```
Key Pattern                        Value (JSON stringified)
─────────────────────────────────  ─────────────────────────
pm:properties                      Array of all properties
pm:units                           Array of all units
pm:tenants                         Array of all tenants
pm:leases                          Array of all leases
pm:payments                        Array of all payments
pm:maintenance                     Array of all maintenance requests
pm:settings                        App settings (currency, date format, etc.)
```

Batch related reads/writes — load all data on app init into React state, then persist on changes.
Use a debounced save (300ms) to avoid excessive writes.

Each entity gets a unique ID generated via `crypto.randomUUID()` or a timestamp-based fallback.

Read `references/data-model.md` for the full field-by-field schema for every entity.

## Implementation Approach

When building this app, follow this order:

1. **Data layer first**: Define all TypeScript-like data shapes as JSDoc comments. Build the storage load/save logic and the reducer that manages all state transitions (add, update, delete for each entity).
2. **Shell & navigation**: App layout with sidebar, routing via state (no react-router needed — just track `currentPage` in state).
3. **Dashboard**: Build summary cards and charts. This forces you to write the aggregation logic early.
4. **Properties → Units → Tenants**: The core entities, in dependency order.
5. **Leases**: Ties units to tenants — depends on both being done.
6. **Payments**: Depends on leases.
7. **Maintenance**: Mostly independent, can be done anytime after units.
8. **Reports**: Last — aggregates everything.

## Error Handling & Validation

- Every form must validate required fields before saving.
- Show inline validation errors (red text below the field).
- Prevent duplicate unit numbers within the same property.
- Prevent overlapping active leases on the same unit.
- Confirm before any delete action with a modal/dialog.
- Handle storage failures gracefully with user-visible error messages.
- Provide a "Reset All Data" option in settings (with double-confirmation).

## Sample Data

On first load (no data in storage), offer to populate with sample data so the user can explore immediately. Sample data should include:
- 2–3 properties of different types
- 5–10 units across those properties with mixed types and statuses
- 3–5 tenants with active leases
- A mix of paid, pending, and overdue payments
- 2–3 maintenance requests at various statuses

## Iteration & Extension

When the user asks to modify or extend the app, read this skill again to maintain consistency. Common extension requests and how to handle them:
- **New unit type**: Add to the unit type enum, update any type-specific logic or icons.
- **New payment method**: Add to the payment method enum, no structural changes needed.
- **Document uploads**: Not supported in artifact environment — suggest tracking document references (name, type, notes) as metadata instead.
- **Multi-currency**: Add currency field to property or lease, display with appropriate symbol.
- **Notifications/reminders**: Implement as an in-app notification panel, since push notifications aren't available.
