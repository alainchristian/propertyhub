import { newId, now } from './helpers';

/**
 * Auto-generate one payment record per calendar month of the lease term.
 * Due date is set to `paymentDayOfMonth` of each month (capped at 28).
 */
export function generatePaymentsForLease(lease) {
  const payments = [];
  const start = new Date(lease.startDate);
  const end   = new Date(lease.endDate);

  let cur = new Date(start.getFullYear(), start.getMonth(), 1);

  while (cur <= end) {
    const day = Math.min(lease.paymentDayOfMonth || 1, 28);
    const dueDate = [
      cur.getFullYear(),
      String(cur.getMonth() + 1).padStart(2, '0'),
      String(day).padStart(2, '0'),
    ].join('-');

    payments.push({
      id:            newId(),
      leaseId:       lease.id,
      amount:        lease.monthlyRent,
      dueDate,
      paidDate:      null,
      method:        null,
      status:        'pending',
      receiptNumber: '',
      notes:         '',
      createdAt:     now(),
      updatedAt:     now(),
    });

    cur.setMonth(cur.getMonth() + 1);
  }

  return payments;
}
