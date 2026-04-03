import { newId, now, today } from '../utils/helpers';
import { generatePaymentsForLease } from '../utils/payments';
import { DEFAULT_SETTINGS } from '../constants';

export function buildSampleData() {
  const p1 = newId(), p2 = newId(), p3 = newId();
  const u1 = newId(), u2 = newId(), u3 = newId(), u4 = newId(),
        u5 = newId(), u6 = newId(), u7 = newId();
  const t1 = newId(), t2 = newId(), t3 = newId(), t4 = newId();
  const l1 = newId(), l2 = newId(), l3 = newId(), l4 = newId();

  const properties = [
    {
      id: p1, name: 'Sunrise Apartments', address: 'KG 15 Ave, Kigali',
      city: 'Kigali', country: 'Rwanda', propertyType: 'residential-only',
      description: 'Modern residential complex', floors: 4, yearBuilt: 2018,
      acquisitionDate: '2019-03-15', totalArea: 2400, notes: '',
      createdAt: now(), updatedAt: now(),
    },
    {
      id: p2, name: 'Central Business Park', address: 'KN 3 St, Kigali',
      city: 'Kigali', country: 'Rwanda', propertyType: 'commercial-only',
      description: 'Commercial offices and retail', floors: 6, yearBuilt: 2015,
      acquisitionDate: '2020-07-01', totalArea: 5000, notes: '',
      createdAt: now(), updatedAt: now(),
    },
    {
      id: p3, name: 'Kimisagara Warehouse Complex', address: 'KK 8 Ave, Kigali',
      city: 'Kigali', country: 'Rwanda', propertyType: 'industrial',
      description: 'Industrial warehouse spaces', floors: 1, yearBuilt: 2012,
      acquisitionDate: '2021-01-10', totalArea: 8000, notes: '',
      createdAt: now(), updatedAt: now(),
    },
  ];

  const units = [
    { id: u1, propertyId: p1, unitNumber: 'A101', unitType: 'residential', floor: 1,  area: 85,   bedrooms: 2, bathrooms: 1, baseRent: 450000,  status: 'occupied',           amenities: 'parking, balcony',      description: '', createdAt: now(), updatedAt: now() },
    { id: u2, propertyId: p1, unitNumber: 'A201', unitType: 'residential', floor: 2,  area: 95,   bedrooms: 3, bathrooms: 2, baseRent: 550000,  status: 'occupied',           amenities: 'parking, balcony, gym', description: '', createdAt: now(), updatedAt: now() },
    { id: u3, propertyId: p1, unitNumber: 'B101', unitType: 'residential', floor: 1,  area: 75,   bedrooms: 2, bathrooms: 1, baseRent: 400000,  status: 'vacant',             amenities: 'parking',               description: '', createdAt: now(), updatedAt: now() },
    { id: u4, propertyId: p2, unitNumber: 'C101', unitType: 'office',      floor: 1,  area: 120,  bedrooms: 0, bathrooms: 1, baseRent: 800000,  status: 'occupied',           amenities: 'parking, reception',    description: '', createdAt: now(), updatedAt: now() },
    { id: u5, propertyId: p2, unitNumber: 'C201', unitType: 'retail',      floor: 2,  area: 200,  bedrooms: 0, bathrooms: 2, baseRent: 1200000, status: 'vacant',             amenities: 'parking',               description: '', createdAt: now(), updatedAt: now() },
    { id: u6, propertyId: p2, unitNumber: 'D101', unitType: 'commercial',  floor: 1,  area: 150,  bedrooms: 0, bathrooms: 1, baseRent: 900000,  status: 'under-maintenance',  amenities: '',                      description: '', createdAt: now(), updatedAt: now() },
    { id: u7, propertyId: p3, unitNumber: 'W001', unitType: 'warehouse',   floor: 0,  area: 1200, bedrooms: 0, bathrooms: 1, baseRent: 2000000, status: 'occupied',           amenities: 'loading dock',          description: '', createdAt: now(), updatedAt: now() },
  ];

  const tenants = [
    { id: t1, firstName: 'Jean',    lastName: 'Habimana',   email: 'jean.habimana@email.com', phone: '+250 788 123 456', idNumber: 'ID001234567', dateOfBirth: '1985-06-15', emergencyContact: 'Marie Habimana',    emergencyPhone: '+250 788 654 321', notes: '',                createdAt: now(), updatedAt: now() },
    { id: t2, firstName: 'Alice',   lastName: 'Mukamana',   email: 'alice.m@email.com',       phone: '+250 722 987 654', idNumber: 'ID009876543', dateOfBirth: '1990-11-22', emergencyContact: 'Patrick Mukamana',  emergencyPhone: '+250 722 111 222', notes: '',                createdAt: now(), updatedAt: now() },
    { id: t3, firstName: 'Kigali',  lastName: 'Tech Ltd',   email: 'info@kigalitech.rw',      phone: '+250 788 555 000', idNumber: 'BRN789012',   dateOfBirth: '',           emergencyContact: 'John Director',     emergencyPhone: '+250 788 555 001', notes: 'Corporate tenant', createdAt: now(), updatedAt: now() },
    { id: t4, firstName: 'Pierre',  lastName: 'Nkurunziza', email: 'pierre@email.com',         phone: '+250 733 444 555', idNumber: 'ID456789',    dateOfBirth: '1978-04-10', emergencyContact: 'Rose Nkurunziza',  emergencyPhone: '+250 733 444 556', notes: '',                createdAt: now(), updatedAt: now() },
  ];

  const leases = [
    { id: l1, unitId: u1, tenantId: t1, startDate: '2024-01-01', endDate: '2025-12-31', monthlyRent: 450000,  depositAmount: 900000,  paymentDayOfMonth: 1, status: 'active', terms: 'No pets policy', terminationDate: null, terminationReason: '', notes: '', createdAt: now(), updatedAt: now() },
    { id: l2, unitId: u2, tenantId: t2, startDate: '2024-03-01', endDate: '2025-08-31', monthlyRent: 550000,  depositAmount: 1100000, paymentDayOfMonth: 5, status: 'active', terms: '',              terminationDate: null, terminationReason: '', notes: '', createdAt: now(), updatedAt: now() },
    { id: l3, unitId: u7, tenantId: t3, startDate: '2024-06-01', endDate: '2026-05-31', monthlyRent: 2000000, depositAmount: 4000000, paymentDayOfMonth: 1, status: 'active', terms: 'Annual review clause', terminationDate: null, terminationReason: '', notes: '', createdAt: now(), updatedAt: now() },
    { id: l4, unitId: u4, tenantId: t4, startDate: '2024-05-01', endDate: '2026-04-30', monthlyRent: 800000,  depositAmount: 1600000, paymentDayOfMonth: 1, status: 'active', terms: '',              terminationDate: null, terminationReason: '', notes: '', createdAt: now(), updatedAt: now() },
  ];

  // Build and randomise payment history
  const todayStr = today();
  const payments = leases.flatMap(lease => {
    const generated = generatePaymentsForLease(lease);
    return generated.map(p => {
      if (p.dueDate < todayStr) {
        const roll = Math.random();
        if (roll > 0.3) {
          return { ...p, status: 'paid', paidDate: p.dueDate, method: ['cash', 'bank-transfer', 'mobile-money'][Math.floor(Math.random() * 3)] };
        }
        if (roll > 0.15) {
          return { ...p, status: 'overdue' };
        }
      }
      return p;
    });
  });

  const maintenance = [
    {
      id: newId(), unitId: u3, category: 'plumbing', priority: 'high', status: 'open',
      title: 'Leaking pipe in bathroom',
      description: 'Water pipe under sink is leaking. Needs urgent attention.',
      reportedDate: '2026-03-25', resolvedDate: null,
      estimatedCost: 50000, actualCost: null, resolutionNotes: '',
      createdAt: now(), updatedAt: now(),
    },
    {
      id: newId(), unitId: u6, category: 'electrical', priority: 'urgent', status: 'in-progress',
      title: 'Electrical fault — main panel',
      description: 'Main electrical panel tripping repeatedly. Unit currently under maintenance.',
      reportedDate: '2026-03-20', resolvedDate: null,
      estimatedCost: 200000, actualCost: null,
      resolutionNotes: 'Electrician scheduled for next week',
      createdAt: now(), updatedAt: now(),
    },
    {
      id: newId(), unitId: u1, category: 'painting', priority: 'low', status: 'completed',
      title: 'Repaint living room walls',
      description: 'Tenant requested repainting of living room after 3 years.',
      reportedDate: '2026-02-10', resolvedDate: '2026-02-20',
      estimatedCost: 80000, actualCost: 75000,
      resolutionNotes: 'Completed with premium paint',
      createdAt: now(), updatedAt: now(),
    },
  ];

  return { properties, units, tenants, leases, payments, maintenance, settings: DEFAULT_SETTINGS };
}
