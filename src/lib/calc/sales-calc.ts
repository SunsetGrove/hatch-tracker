/**
 * Sales math, computed server-side on write and mirrored client-side for
 * live preview while typing. All money values are integer cents.
 */

export function totalSaleCents(qty: number, pricePerUnitCents: number): number {
  return qty * pricePerUnitCents;
}

export function balanceDueCents(
  totalSaleCentsValue: number,
  depositReceivedCents: number
): number {
  return totalSaleCentsValue - depositReceivedCents;
}

export function paidInFull(balanceDueCentsValue: number): boolean {
  return balanceDueCentsValue <= 0;
}
