# UI Components & Patterns Reference

Reusable patterns and component specifications for the property management app.

---

## Table of Contents
1. [Layout Shell](#layout-shell)
2. [Navigation](#navigation)
3. [Dashboard Cards](#dashboard-cards)
4. [Data Tables](#data-tables)
5. [Forms](#forms)
6. [Modals & Dialogs](#modals--dialogs)
7. [Status Badges](#status-badges)
8. [Empty States](#empty-states)
9. [Charts](#charts)
10. [Color System](#color-system)
11. [Icon Mapping](#icon-mapping)

---

## Layout Shell

```
┌──────────────────────────────────────────────────┐
│  Sidebar (240px)  │        Main Content          │
│  ┌─────────────┐  │  ┌──────────────────────┐    │
│  │   App Logo   │  │  │  Page Header         │    │
│  │─────────────│  │  │  (title + actions)    │    │
│  │  Dashboard   │  │  ├──────────────────────┤    │
│  │  Properties  │  │  │                      │    │
│  │  Units       │  │  │   Page Content       │    │
│  │  Tenants     │  │  │   (scrollable)       │    │
│  │  Leases      │  │  │                      │    │
│  │  Payments    │  │  │                      │    │
│  │  Maintenance │  │  │                      │    │
│  │  Reports     │  │  │                      │    │
│  │─────────────│  │  │                      │    │
│  │  Settings    │  │  └──────────────────────┘    │
│  └─────────────┘  │                              │
└──────────────────────────────────────────────────┘
```

- Sidebar: fixed left, full height, dark background
- Main content: flex-grow, scrollable, light background
- Page header: sticky top within main content, has breadcrumb, page title, and primary action button

## Navigation

Each nav item has: icon (Lucide), label, and a notification badge (optional, for counts like overdue payments).

| Page          | Icon (Lucide)      | Badge                    |
|---------------|--------------------|--------------------------|
| Dashboard     | LayoutDashboard    | —                        |
| Properties    | Building2          | —                        |
| Units         | DoorOpen           | vacant count             |
| Tenants       | Users              | —                        |
| Leases        | FileText           | expiring soon count      |
| Payments      | CreditCard         | overdue count            |
| Maintenance   | Wrench             | open requests count      |
| Reports       | BarChart3          | —                        |
| Settings      | Settings           | —                        |

## Dashboard Cards

Summary cards at the top of the dashboard. Each card has:
- Icon (colored circle background)
- Label (small, muted text)
- Value (large, bold number)
- Optional trend indicator (up/down arrow with percentage)

Recommended cards:
1. Total Properties (Building2 icon, blue)
2. Total Units (DoorOpen icon, indigo)
3. Occupancy Rate (Percent icon, green if >80%, amber if 50-80%, red if <50%)
4. Monthly Revenue (DollarSign/Coins icon, emerald)
5. Overdue Payments (AlertTriangle icon, red, count)
6. Open Maintenance (Wrench icon, amber, count)

## Data Tables

Use for: payments, leases, maintenance list view.

Features every table must have:
- Column headers with sort indicators (click to toggle asc/desc)
- Search input (filters across all visible text columns)
- Filter dropdowns (specific to the entity — e.g., status, property, type)
- Row hover highlight
- Action column (view, edit, delete icons)
- Pagination or "show more" for lists > 20 items
- Column widths: fit content, with the main name/title column taking remaining space

## Forms

All forms follow these patterns:

- **Layout**: Single column for simple forms, two columns for forms with many fields (responsive — stacks on narrow screens).
- **Labels**: Above inputs, medium weight, with required indicator (*) in red.
- **Inputs**: Full width within their column, consistent height (40px), rounded border, focus ring in primary color.
- **Dropdowns**: Native select for enums, or custom dropdown for searchable lists (property, unit, tenant selection).
- **Date inputs**: Use native date input type.
- **Number inputs**: Use native number input with min/step attributes.
- **Textarea**: For description/notes fields, 3-4 rows default.
- **Error messages**: Red text directly below the offending field, shown on blur or on submit.
- **Submit area**: Sticky bottom bar with Cancel (secondary) and Save (primary) buttons, right-aligned.

## Modals & Dialogs

- **Confirmation Dialog**: For delete actions and destructive operations. Title, message, Cancel + Confirm (red for delete) buttons.
- **Form Modal**: For add/edit entities. Full-width on mobile, max-width 600px on desktop. Scrollable content area, sticky header and footer.
- **Detail Slideout** (optional): For viewing entity details without leaving the current page. Slides in from the right, 480px wide.

## Status Badges

Consistent, color-coded pill badges used across all modules:

| Status          | Background    | Text       | Used In              |
|-----------------|---------------|------------|----------------------|
| active          | green-100     | green-800  | Leases               |
| occupied        | green-100     | green-800  | Units                |
| paid            | green-100     | green-800  | Payments             |
| completed       | green-100     | green-800  | Maintenance          |
| pending         | amber-100     | amber-800  | Leases, Payments     |
| expiring-soon   | amber-100     | amber-800  | Leases (< 30 days)   |
| in-progress     | blue-100      | blue-800   | Maintenance          |
| reserved        | blue-100      | blue-800   | Units                |
| partial         | amber-100     | amber-800  | Payments             |
| vacant          | gray-100      | gray-800   | Units                |
| expired         | gray-100      | gray-800   | Leases               |
| cancelled       | gray-100      | gray-800   | Maintenance          |
| overdue         | red-100       | red-800    | Payments             |
| terminated      | red-100       | red-800    | Leases               |
| under-maintenance | orange-100  | orange-800 | Units                |
| urgent          | red-100       | red-800    | Maintenance priority |
| high            | orange-100    | orange-800 | Maintenance priority |
| medium          | amber-100     | amber-800  | Maintenance priority |
| low             | blue-100      | blue-800   | Maintenance priority |

## Empty States

Every list/table must handle the empty case with:
- A relevant Lucide icon (64x64, muted color)
- A heading: "No [entities] yet"
- A subtitle: Brief helpful message
- A CTA button: "Add [Entity]" in primary color

Example:
```
      🏠 (Building2 icon, large, muted)
      
      No Properties Yet
      Add your first property to get started
      
      [ + Add Property ]
```

## Charts

Use Recharts library. Standard chart configurations:

**Revenue Line Chart** (Dashboard):
- X-axis: months (last 12)
- Y-axis: revenue amount
- Line color: primary accent
- Area fill with gradient (transparent at bottom)
- Tooltip showing month + amount
- Responsive container

**Occupancy Pie/Donut Chart** (Dashboard):
- Segments: occupied (green), vacant (gray), under-maintenance (amber)
- Center label showing overall occupancy %
- Legend below

**Payment Status Bar Chart** (Reports):
- Grouped by month
- Stacked bars: paid (green), partial (amber), overdue (red), pending (gray)

## Color System

Define as CSS variables or Tailwind config. Recommended palette:

```
Primary:     slate-800 (#1e293b)     — sidebar, headers
Secondary:   slate-600 (#475569)     — secondary text
Accent:      teal-600 (#0d9488)      — primary actions, links, highlights
Surface:     slate-50 (#f8fafc)      — main background
Card:        white (#ffffff)          — card backgrounds
Border:      slate-200 (#e2e8f0)     — borders, dividers

Success:     emerald-600 (#059669)   — positive states
Warning:     amber-500 (#f59e0b)     — caution states
Danger:      red-600 (#dc2626)       — error/urgent states
Info:        blue-600 (#2563eb)      — informational states
```

## Icon Mapping

Consistent icon usage across the app (all from lucide-react):

| Concept        | Icon            | Usage                           |
|----------------|-----------------|---------------------------------|
| Property       | Building2       | Nav, cards, selectors           |
| Unit           | DoorOpen        | Nav, cards, selectors           |
| Tenant         | Users / User    | Nav, cards, selectors           |
| Lease          | FileText        | Nav, cards, selectors           |
| Payment        | CreditCard      | Nav, cards, selectors           |
| Maintenance    | Wrench          | Nav, cards, selectors           |
| Dashboard      | LayoutDashboard | Nav                             |
| Reports        | BarChart3       | Nav                             |
| Settings       | Settings        | Nav                             |
| Add/Create     | Plus            | Action buttons                  |
| Edit           | Pencil          | Row actions                     |
| Delete         | Trash2          | Row actions                     |
| View           | Eye             | Row actions                     |
| Search         | Search          | Search inputs                   |
| Filter         | Filter          | Filter controls                 |
| Calendar       | Calendar        | Date fields                     |
| Money          | Coins           | Financial values                |
| Alert          | AlertTriangle   | Warnings, overdue               |
| Check          | CheckCircle     | Success states                  |
| Close          | X               | Modal close, dismiss            |
| Back           | ArrowLeft       | Detail view back button         |
| Export         | Download        | Export actions                   |
| Refresh        | RefreshCw       | Reload data                     |
