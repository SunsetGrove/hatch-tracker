import { describe, expect, it } from "vitest";
import {
  totalSaleCents,
  balanceDueCents,
  paidInFull,
} from "@/lib/calc/sales-calc";

describe("totalSaleCents", () => {
  it("multiplies qty by unit price", () => {
    expect(totalSaleCents(5, 1000)).toBe(5000);
  });

  it("returns 0 when qty is 0", () => {
    expect(totalSaleCents(0, 1000)).toBe(0);
  });

  it("returns 0 when price is 0", () => {
    expect(totalSaleCents(5, 0)).toBe(0);
  });
});

describe("balanceDueCents", () => {
  it("subtracts deposit from total for a normal case", () => {
    expect(balanceDueCents(5000, 2000)).toBe(3000);
  });

  it("is 0 when deposit equals total exactly (boundary)", () => {
    expect(balanceDueCents(5000, 5000)).toBe(0);
  });

  it("goes negative when deposit exceeds total (overpayment)", () => {
    expect(balanceDueCents(5000, 6000)).toBe(-1000);
  });

  it("equals total when deposit is 0", () => {
    expect(balanceDueCents(5000, 0)).toBe(5000);
  });
});

describe("paidInFull", () => {
  it("is true when balance is exactly 0 (boundary)", () => {
    expect(paidInFull(0)).toBe(true);
  });

  it("is true when balance is negative (overpaid)", () => {
    expect(paidInFull(-100)).toBe(true);
  });

  it("is false when balance is positive", () => {
    expect(paidInFull(1)).toBe(false);
  });
});
