# Data Model Reference

Complete field-level schema for every entity in the property management system.
All IDs are UUID strings. All dates are ISO 8601 strings (YYYY-MM-DD). All monetary values are numbers (no currency symbol — currency is stored in settings).

---

## Table of Contents
1. [Property](#property)
2. [Unit](#unit)
3. [Tenant](#tenant)
4. [Lease](#lease)
5. [Payment](#payment)
6. [Maintenance Request](#maintenance-request)
7. [Settings](#settings)
8. [Enums](#enums)
9. [Validation Rules](#validation-rules)

---

## Property

| Field           | Type     | Required | Description                                      |
|-----------------|----------|----------|--------------------------------------------------|
| id              | string   | auto     | UUID, generated on creation                      |
| name            | string   | yes      | Display name (e.g., "Sunrise Apartments")        |
| address         | string   | yes      | Full street address                              |
| city            | string   | no       | City name                                        |
| country         | string   | no       | Country                                          |
| propertyType    | enum     | yes      | See Property Types enum                          |
| description     | string   | no       | Free-text notes about the property               |
| acquisitionDate | date     | no       | When the property was acquired                   |
| totalArea       | number   | no       | Total area in sqm or sqft (see settings)         |
| floors          | number   | no       | Number of floors/stories                         |
| yearBuilt       | number   | no       | Construction year                                |
| notes           | string   | no       | Additional notes                                 |
| createdAt       | datetime | auto     | ISO timestamp of creation                        |
| updatedAt       | datetime | auto     | ISO timestamp of last update                     |

**Computed fields** (derived, not stored):
- `unitCount` — count of units belonging to this property
- `occupiedUnits` — count of units with status "occupied"
- `vacantUnits` — count of units with status "vacant"
- `occupancyRate` — occupiedUnits / unitCount as percentage
- `totalMonthlyRevenue` — sum of monthly rent from all active leases on this property's units
- `overduePayments` — count of overdue payments on this property's units

---

## Unit

| Field        | Type   | Required | Description                                         |
|--------------|--------|----------|-----------------------------------------------------|
| id           | string | auto     | UUID                                                |
| propertyId   | string | yes      | FK to Property                                      |
| unitNumber   | string | yes      | Identifier within the property (e.g., "A101", "G-3")|
| unitType     | enum   | yes      | See Unit Types enum                                 |
| floor        | number | no       | Floor number (0 = ground)                           |
| area         | number | no       | Unit area in sqm or sqft                            |
| bedrooms     | number | no       | Number of bedrooms (residential units)              |
| bathrooms    | number | no       | Number of bathrooms (residential units)             |
| baseRent     | number | no       | Suggested/listed monthly rent                       |
| status       | enum   | yes      | See Unit Status enum, default "vacant"              |
| amenities    | string | no       | Comma-separated amenities (parking, balcony, etc.)  |
| description  | string | no       | Free-text description                               |
| createdAt    | datetime | auto   | ISO timestamp                                       |
| updatedAt    | datetime | auto   | ISO timestamp                                       |

**Constraints**:
- `unitNumber` must be unique within the same `propertyId`
- Changing status to "occupied" requires an active lease
- Changing status to "vacant" should check for active leases first

---

## Tenant

| Field              | Type   | Required | Description                          |
|--------------------|--------|----------|--------------------------------------|
| id                 | string | auto     | UUID                                 |
| firstName          | string | yes      | First name                           |
| lastName           | string | yes      | Last name                            |
| email              | string | no       | Email address                        |
| phone              | string | yes      | Primary phone number                 |
| idNumber           | string | no       | National ID or passport number       |
| dateOfBirth        | date   | no       | Date of birth                        |
| emergencyContact   | string | no       | Emergency contact name               |
| emergencyPhone     | string | no       | Emergency contact phone              |
| notes              | string | no       | Additional notes                     |
| createdAt          | datetime | auto   | ISO timestamp                        |
| updatedAt          | datetime | auto   | ISO timestamp                        |

**Computed fields**:
- `fullName` — firstName + " " + lastName
- `currentLease` — the active lease for this tenant (if any)
- `currentUnit` — the unit tied to the current lease
- `currentProperty` — the property of the current unit

---

## Lease

| Field          | Type   | Required | Description                                    |
|----------------|--------|----------|------------------------------------------------|
| id             | string | auto     | UUID                                           |
| unitId         | string | yes      | FK to Unit                                     |
| tenantId       | string | yes      | FK to Tenant                                   |
| startDate      | date   | yes      | Lease start date                               |
| endDate        | date   | yes      | Lease end date                                 |
| monthlyRent    | number | yes      | Monthly rent amount                            |
| depositAmount  | number | no       | Security deposit amount                        |
| paymentDayOfMonth | number | no    | Day rent is due each month (1-28), default 1   |
| status         | enum   | yes      | See Lease Status enum, default "active"        |
| terms          | string | no       | Special terms or conditions                    |
| terminationDate | date  | no       | Early termination date (if terminated)         |
| terminationReason | string | no   | Reason for early termination                   |
| notes          | string | no       | Additional notes                               |
| createdAt      | datetime | auto   | ISO timestamp                                  |
| updatedAt      | datetime | auto   | ISO timestamp                                  |

**Constraints**:
- No two active leases on the same unit with overlapping date ranges
- `endDate` must be after `startDate`
- `paymentDayOfMonth` must be between 1 and 28 (to avoid month-length issues)
- Setting status to "active" should set the unit's status to "occupied"
- Setting status to "terminated" or "expired" should set the unit's status to "vacant" (if no other active lease exists)

---

## Payment

| Field         | Type   | Required | Description                                    |
|---------------|--------|----------|------------------------------------------------|
| id            | string | auto     | UUID                                           |
| leaseId       | string | yes      | FK to Lease                                    |
| amount        | number | yes      | Payment amount                                 |
| dueDate       | date   | yes      | When payment was/is due                        |
| paidDate      | date   | no       | When payment was actually made (null if unpaid)|
| method        | enum   | no       | See Payment Method enum                        |
| status        | enum   | yes      | See Payment Status enum, default "pending"     |
| receiptNumber | string | no       | Receipt or reference number                    |
| notes         | string | no       | Additional notes                               |
| createdAt     | datetime | auto   | ISO timestamp                                  |
| updatedAt     | datetime | auto   | ISO timestamp                                  |

**Computed fields**:
- `isOverdue` — status is "pending" and dueDate < today
- `daysOverdue` — if overdue, number of days past due
- `tenant` — derived from lease → tenant
- `unit` — derived from lease → unit
- `property` — derived from lease → unit → property

**Auto-generation**: When a lease is created, generate payment records for each month of the lease term automatically, with due dates set to the `paymentDayOfMonth`.

---

## Maintenance Request

| Field           | Type   | Required | Description                                    |
|-----------------|--------|----------|------------------------------------------------|
| id              | string | auto     | UUID                                           |
| unitId          | string | yes      | FK to Unit                                     |
| category        | enum   | yes      | See Maintenance Category enum                  |
| priority        | enum   | yes      | See Maintenance Priority enum, default "medium"|
| status          | enum   | yes      | See Maintenance Status enum, default "open"    |
| title           | string | yes      | Short summary of the issue                     |
| description     | string | yes      | Detailed description of the issue              |
| reportedDate    | date   | yes      | When the issue was reported, default today      |
| resolvedDate    | date   | no       | When the issue was resolved                    |
| estimatedCost   | number | no       | Estimated repair cost                          |
| actualCost      | number | no       | Actual repair cost (filled on completion)      |
| resolutionNotes | string | no       | Notes on how the issue was resolved            |
| createdAt       | datetime | auto   | ISO timestamp                                  |
| updatedAt       | datetime | auto   | ISO timestamp                                  |

**Computed fields**:
- `resolutionDays` — if resolved, days between reportedDate and resolvedDate
- `tenant` — current tenant of the unit (if occupied)
- `property` — derived from unit → property

---

## Settings

| Field          | Type   | Default   | Description                              |
|----------------|--------|-----------|------------------------------------------|
| currency       | string | "RWF"     | Currency code (RWF, USD, EUR, etc.)      |
| currencySymbol | string | "FRw"     | Display symbol                           |
| areaUnit       | string | "sqm"     | Area measurement unit (sqm or sqft)      |
| dateFormat     | string | "DD/MM/YYYY" | Date display format                   |
| appName        | string | "PropertyHub" | Customizable app title              |

---

## Enums

### Property Types
`multi-use` | `residential-only` | `commercial-only` | `industrial` | `mixed-use`

### Unit Types
`residential` | `commercial` | `office` | `warehouse` | `retail` | `mixed-use` | `parking` | `storage`

### Unit Status
`vacant` | `occupied` | `under-maintenance` | `reserved`

### Lease Status
`active` | `expired` | `terminated` | `pending`

### Payment Status
`pending` | `paid` | `overdue` | `partial`

### Payment Methods
`cash` | `bank-transfer` | `mobile-money` | `check` | `card` | `other`

### Maintenance Categories
`plumbing` | `electrical` | `hvac` | `structural` | `painting` | `cleaning` | `security` | `appliance` | `general`

### Maintenance Priority
`low` | `medium` | `high` | `urgent`

### Maintenance Status
`open` | `in-progress` | `completed` | `cancelled`

---

## Validation Rules

These rules must be enforced at the form level before any data is saved:

1. **Required fields**: All fields marked "yes" in Required column must be non-empty.
2. **Unique unit numbers**: No two units in the same property may share a `unitNumber`.
3. **Lease date range**: `endDate` must be strictly after `startDate`.
4. **No overlapping leases**: When creating/editing a lease, check that no other active lease on the same unit overlaps in date range.
5. **Payment amount**: Must be a positive number.
6. **Payment day of month**: Must be an integer between 1 and 28.
7. **Email format**: If provided, must match a basic email regex.
8. **Phone format**: Must be non-empty string (formats vary by country, so just require presence).
9. **Cascading status**: Creating an active lease on a unit sets unit status to "occupied". Ending the last active lease on a unit sets it to "vacant".
10. **Delete protection**: Deleting a property should warn if it has units. Deleting a unit should warn if it has an active lease. Deleting a tenant should warn if they have an active lease.
