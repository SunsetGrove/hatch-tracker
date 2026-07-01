import { describe, expect, it } from "vitest";
import {
  addDays,
  diffDays,
  candleDate,
  lockdownDate,
  hatchDate,
  pickupReady,
  incubationDay,
  daysToHatch,
  lockdownSoon,
  hatchOverdue,
  hatchImminent,
  hatchLate,
  type SpeciesDays,
} from "@/lib/calc/tray-dates";

const chicken: SpeciesDays = { candleDay: 10, lockdownDay: 18, hatchDays: 21 };

describe("addDays", () => {
  it("adds positive days", () => {
    expect(addDays("2026-01-01", 21)).toBe("2026-01-22");
  });

  it("subtracts with negative days", () => {
    expect(addDays("2026-01-22", -21)).toBe("2026-01-01");
  });

  it("handles zero days (identity)", () => {
    expect(addDays("2026-03-15", 0)).toBe("2026-03-15");
  });

  it("rolls over month boundaries", () => {
    expect(addDays("2026-01-25", 10)).toBe("2026-02-04");
  });

  it("rolls over year boundaries", () => {
    expect(addDays("2025-12-25", 10)).toBe("2026-01-04");
  });

  it("handles leap-year Feb 29 correctly (2028 is a leap year)", () => {
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2028-02-29", 1)).toBe("2028-03-01");
  });

  it("skips Feb 29 in a non-leap year (2026)", () => {
    expect(addDays("2026-02-28", 1)).toBe("2026-03-01");
  });
});

describe("diffDays", () => {
  it("returns positive when `to` is later than `from`", () => {
    expect(diffDays("2026-01-22", "2026-01-01")).toBe(21);
  });

  it("returns negative when `to` is earlier than `from`", () => {
    expect(diffDays("2026-01-01", "2026-01-22")).toBe(-21);
  });

  it("returns 0 for identical dates", () => {
    expect(diffDays("2026-01-01", "2026-01-01")).toBe(0);
  });
});

describe("tray milestone dates", () => {
  it("computes candle/lockdown/hatch dates off setDate for chicken (21/10/18)", () => {
    const setDate = "2026-01-01";
    expect(candleDate(setDate, chicken)).toBe("2026-01-11");
    expect(lockdownDate(setDate, chicken)).toBe("2026-01-19");
    expect(hatchDate(setDate, chicken)).toBe("2026-01-22");
  });

  it("computes pickupReady as one day after hatch", () => {
    expect(pickupReady("2026-01-22")).toBe("2026-01-23");
  });
});

describe("incubationDay", () => {
  it("is day 1 on the set date itself", () => {
    expect(incubationDay("2026-01-01", "2026-01-01")).toBe(1);
  });

  it("increments by one per elapsed day", () => {
    expect(incubationDay("2026-01-05", "2026-01-01")).toBe(5);
  });

  it("is floored at 1 even if today is before setDate", () => {
    expect(incubationDay("2025-12-25", "2026-01-01")).toBe(1);
  });
});

describe("daysToHatch", () => {
  it("is positive before hatch", () => {
    expect(daysToHatch("2026-01-22", "2026-01-20")).toBe(2);
  });

  it("is exactly 0 on hatch day", () => {
    expect(daysToHatch("2026-01-22", "2026-01-22")).toBe(0);
  });

  it("is negative after hatch day", () => {
    expect(daysToHatch("2026-01-22", "2026-01-25")).toBe(-3);
  });
});

describe("lockdownSoon", () => {
  const lockdown = "2026-01-19";

  it("is true exactly 2 days out (boundary)", () => {
    expect(lockdownSoon("active", lockdown, "2026-01-17")).toBe(true);
  });

  it("is true exactly 0 days out (boundary, lockdown day itself)", () => {
    expect(lockdownSoon("active", lockdown, "2026-01-19")).toBe(true);
  });

  it("is false 3 days out (just past the window)", () => {
    expect(lockdownSoon("active", lockdown, "2026-01-16")).toBe(false);
  });

  it("is false once lockdown date has passed (negative days)", () => {
    expect(lockdownSoon("active", lockdown, "2026-01-20")).toBe(false);
  });

  it("is false when status is complete regardless of date", () => {
    expect(lockdownSoon("complete", lockdown, "2026-01-19")).toBe(false);
  });

  it("is true when status is lockdown and within window", () => {
    expect(lockdownSoon("lockdown", lockdown, "2026-01-18")).toBe(true);
  });
});

describe("hatchOverdue", () => {
  const hatch = "2026-01-22";

  it("is false on the hatch date itself (not yet overdue)", () => {
    expect(hatchOverdue("active", hatch, "2026-01-22")).toBe(false);
  });

  it("is true the day after hatch date", () => {
    expect(hatchOverdue("active", hatch, "2026-01-23")).toBe(true);
  });

  it("is false before hatch date", () => {
    expect(hatchOverdue("active", hatch, "2026-01-20")).toBe(false);
  });

  it("is false when status is complete even if past hatch date", () => {
    expect(hatchOverdue("complete", hatch, "2026-01-25")).toBe(false);
  });
});

describe("hatchImminent", () => {
  it("is true at exactly 2 days out (boundary)", () => {
    expect(hatchImminent(2)).toBe(true);
  });

  it("is true at exactly 0 days out (boundary)", () => {
    expect(hatchImminent(0)).toBe(true);
  });

  it("is false at 3 days out", () => {
    expect(hatchImminent(3)).toBe(false);
  });

  it("is false when negative (already hatched)", () => {
    expect(hatchImminent(-1)).toBe(false);
  });
});

describe("hatchLate", () => {
  it("is false at exactly 0 days out (boundary, not late)", () => {
    expect(hatchLate(0)).toBe(false);
  });

  it("is true at -1 days (just past)", () => {
    expect(hatchLate(-1)).toBe(true);
  });

  it("is false when positive (still before hatch)", () => {
    expect(hatchLate(5)).toBe(false);
  });
});
