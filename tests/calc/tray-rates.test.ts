import { describe, expect, it } from "vitest";
import {
  fertilityPct,
  hatchOfFertilePct,
  overallHatchPct,
} from "@/lib/calc/tray-rates";

describe("fertilityPct", () => {
  it("computes viableAtCandle / eggsSet for a normal case", () => {
    expect(fertilityPct(20, 18)).toBeCloseTo(0.9);
  });

  it("returns null when eggsSet is 0 (divide by zero)", () => {
    expect(fertilityPct(0, 0)).toBeNull();
  });

  it("returns null when eggsSet is negative", () => {
    expect(fertilityPct(-5, 2)).toBeNull();
  });

  it("returns null when viableAtCandle is null/undefined (not yet candled)", () => {
    expect(fertilityPct(20, null)).toBeNull();
    expect(fertilityPct(20, undefined)).toBeNull();
  });

  it("handles 0 viable out of nonzero eggsSet (all infertile)", () => {
    expect(fertilityPct(20, 0)).toBe(0);
  });

  it("handles 100% fertility", () => {
    expect(fertilityPct(10, 10)).toBe(1);
  });
});

describe("hatchOfFertilePct", () => {
  it("computes hatched / intoLockdown for a normal case", () => {
    expect(hatchOfFertilePct(18, 16)).toBeCloseTo(16 / 18);
  });

  it("returns null when intoLockdown is 0", () => {
    expect(hatchOfFertilePct(0, 0)).toBeNull();
  });

  it("returns null when intoLockdown is negative", () => {
    expect(hatchOfFertilePct(-1, 0)).toBeNull();
  });

  it("returns null when hatched is null/undefined", () => {
    expect(hatchOfFertilePct(18, null)).toBeNull();
    expect(hatchOfFertilePct(18, undefined)).toBeNull();
  });

  it("handles 0 hatched out of nonzero intoLockdown", () => {
    expect(hatchOfFertilePct(18, 0)).toBe(0);
  });
});

describe("overallHatchPct", () => {
  it("computes hatched / eggsSet for a normal case", () => {
    expect(overallHatchPct(20, 16)).toBeCloseTo(0.8);
  });

  it("returns null when eggsSet is 0", () => {
    expect(overallHatchPct(0, 0)).toBeNull();
  });

  it("returns null when eggsSet is negative", () => {
    expect(overallHatchPct(-3, 1)).toBeNull();
  });

  it("returns null when hatched is null/undefined", () => {
    expect(overallHatchPct(20, null)).toBeNull();
    expect(overallHatchPct(20, undefined)).toBeNull();
  });

  it("handles 0 hatched (total failure)", () => {
    expect(overallHatchPct(20, 0)).toBe(0);
  });
});
