import { describe, expect, it } from "vitest";
import {
  adjustedStart,
  adjustedEnd,
  cycleSetDate,
  lockdownConflict,
  hatchConflict,
  generateCycles,
  type Blackout,
  type Stream,
} from "@/lib/calc/planner-calc";
import type { SpeciesDays } from "@/lib/calc/tray-dates";

const chicken: SpeciesDays = { candleDay: 10, lockdownDay: 18, hatchDays: 21 };

describe("adjustedStart / adjustedEnd", () => {
  const blackout: Blackout = {
    startDate: "2026-07-10",
    endDate: "2026-07-15",
    bufferDays: 3,
  };

  it("pulls the start earlier by bufferDays", () => {
    expect(adjustedStart(blackout)).toBe("2026-07-07");
  });

  it("pushes the end later by bufferDays", () => {
    expect(adjustedEnd(blackout)).toBe("2026-07-18");
  });

  it("is a no-op with 0 buffer days", () => {
    const noBuffer: Blackout = { ...blackout, bufferDays: 0 };
    expect(adjustedStart(noBuffer)).toBe("2026-07-10");
    expect(adjustedEnd(noBuffer)).toBe("2026-07-15");
  });
});

describe("cycleSetDate", () => {
  const stream: Stream = {
    firstSetDate: "2026-01-01",
    intervalDays: 14,
    cycleCount: 5,
  };

  it("returns firstSetDate for cycle 1", () => {
    expect(cycleSetDate(stream, 1)).toBe("2026-01-01");
  });

  it("adds (n-1)*intervalDays for later cycles", () => {
    expect(cycleSetDate(stream, 2)).toBe("2026-01-15");
    expect(cycleSetDate(stream, 3)).toBe("2026-01-29");
  });
});

describe("lockdownConflict / hatchConflict", () => {
  const blackouts: Blackout[] = [
    { startDate: "2026-07-10", endDate: "2026-07-15", bufferDays: 2 },
  ];

  it("flags a date inside the raw blackout window", () => {
    expect(lockdownConflict("2026-07-12", blackouts)).toBe(true);
  });

  it("flags a date inside the buffer but outside the raw window", () => {
    // adjusted window is 07-08 .. 07-17
    expect(hatchConflict("2026-07-09", blackouts)).toBe(true);
    expect(hatchConflict("2026-07-16", blackouts)).toBe(true);
  });

  it("does not flag a date exactly on the adjusted boundary edge+1", () => {
    expect(hatchConflict("2026-07-07", blackouts)).toBe(false);
    expect(hatchConflict("2026-07-18", blackouts)).toBe(false);
  });

  it("is true exactly on the adjusted start/end boundary (inclusive)", () => {
    expect(hatchConflict("2026-07-08", blackouts)).toBe(true);
    expect(hatchConflict("2026-07-17", blackouts)).toBe(true);
  });

  it("is false when there are no blackouts at all", () => {
    expect(lockdownConflict("2026-07-12", [])).toBe(false);
  });

  it("checks against multiple blackout windows", () => {
    const many: Blackout[] = [
      { startDate: "2026-01-01", endDate: "2026-01-05", bufferDays: 0 },
      { startDate: "2026-07-10", endDate: "2026-07-15", bufferDays: 0 },
    ];
    expect(lockdownConflict("2026-01-03", many)).toBe(true);
    expect(lockdownConflict("2026-07-11", many)).toBe(true);
    expect(lockdownConflict("2026-03-01", many)).toBe(false);
  });
});

describe("generateCycles", () => {
  const stream: Stream = {
    firstSetDate: "2026-01-01",
    intervalDays: 14,
    cycleCount: 3,
  };

  it("generates the correct number of cycles", () => {
    const cycles = generateCycles(stream, chicken, [], "2026-01-01");
    expect(cycles).toHaveLength(3);
  });

  it("computes cycle 1 dates matching setDate + species offsets", () => {
    const cycles = generateCycles(stream, chicken, [], "2026-01-01");
    const cycle1 = cycles[0];
    expect(cycle1.cycleNumber).toBe(1);
    expect(cycle1.setDate).toBe("2026-01-01");
    expect(cycle1.candleDate).toBe("2026-01-11");
    expect(cycle1.lockdownDate).toBe("2026-01-19");
    expect(cycle1.hatchDate).toBe("2026-01-22");
    expect(cycle1.pickupReady).toBe("2026-01-23");
  });

  it("offsets each subsequent cycle by intervalDays", () => {
    const cycles = generateCycles(stream, chicken, [], "2026-01-01");
    expect(cycles[1].setDate).toBe("2026-01-15");
    expect(cycles[2].setDate).toBe("2026-01-29");
  });

  it("computes daysToHatch relative to the provided today", () => {
    const cycles = generateCycles(stream, chicken, [], "2026-01-20");
    // cycle 1 hatches 2026-01-22 -> 2 days out from 2026-01-20
    expect(cycles[0].daysToHatch).toBe(2);
  });

  it("flags lockdownConflict/hatchConflict per cycle against blackouts", () => {
    // cycle 1: lockdown 2026-01-19, hatch 2026-01-22
    const blackouts: Blackout[] = [
      { startDate: "2026-01-19", endDate: "2026-01-19", bufferDays: 0 },
    ];
    const cycles = generateCycles(stream, chicken, blackouts, "2026-01-01");
    expect(cycles[0].lockdownConflict).toBe(true);
    expect(cycles[0].hatchConflict).toBe(false);
    expect(cycles[1].lockdownConflict).toBe(false);
  });

  it("returns an empty array when cycleCount is 0", () => {
    const zeroStream: Stream = { ...stream, cycleCount: 0 };
    expect(generateCycles(zeroStream, chicken, [], "2026-01-01")).toEqual([]);
  });
});
