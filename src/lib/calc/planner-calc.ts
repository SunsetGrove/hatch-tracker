import {
  addDays,
  candleDate,
  hatchDate,
  lockdownDate,
  pickupReady,
  diffDays,
  type DateString,
  type SpeciesDays,
} from "./tray-dates";

export interface Blackout {
  startDate: DateString;
  endDate: DateString;
  bufferDays: number;
}

export interface AdjustedBlackout {
  adjustedStart: DateString;
  adjustedEnd: DateString;
}

/** Blackout start pulled earlier by bufferDays. */
export function adjustedStart(blackout: Blackout): DateString {
  return addDays(blackout.startDate, -blackout.bufferDays);
}

/** Blackout end pushed later by bufferDays. */
export function adjustedEnd(blackout: Blackout): DateString {
  return addDays(blackout.endDate, blackout.bufferDays);
}

export function adjustedRange(blackout: Blackout): AdjustedBlackout {
  return {
    adjustedStart: adjustedStart(blackout),
    adjustedEnd: adjustedEnd(blackout),
  };
}

/** Inclusive date-in-range check on "YYYY-MM-DD" strings. */
function isWithinRange(
  date: DateString,
  rangeStart: DateString,
  rangeEnd: DateString
): boolean {
  return diffDays(date, rangeStart) >= 0 && diffDays(rangeEnd, date) >= 0;
}

export interface Stream {
  firstSetDate: DateString;
  intervalDays: number;
  cycleCount: number;
}

export interface Cycle {
  cycleNumber: number;
  setDate: DateString;
  candleDate: DateString;
  lockdownDate: DateString;
  hatchDate: DateString;
  pickupReady: DateString;
  daysToHatch: number;
  lockdownConflict: boolean;
  hatchConflict: boolean;
}

/** setDate for cycle `n` (1-indexed) of a stream. */
export function cycleSetDate(stream: Stream, cycleNumber: number): DateString {
  return addDays(
    stream.firstSetDate,
    (cycleNumber - 1) * stream.intervalDays
  );
}

/** True if a date falls within any blackout's buffer-adjusted window. */
export function hasConflict(date: DateString, blackouts: Blackout[]): boolean {
  return blackouts.some((b) => {
    const { adjustedStart: start, adjustedEnd: end } = adjustedRange(b);
    return isWithinRange(date, start, end);
  });
}

export function lockdownConflict(
  lockdownDateStr: DateString,
  blackouts: Blackout[]
): boolean {
  return hasConflict(lockdownDateStr, blackouts);
}

export function hatchConflict(
  hatchDateStr: DateString,
  blackouts: Blackout[]
): boolean {
  return hasConflict(hatchDateStr, blackouts);
}

/**
 * Generate all cycles (1..cycleCount) for a stream against a species'
 * day offsets and a set of blackout windows. `today` is used only to compute
 * daysToHatch for each cycle (does not affect date generation).
 */
export function generateCycles(
  stream: Stream,
  species: SpeciesDays,
  blackouts: Blackout[],
  today: DateString
): Cycle[] {
  const cycles: Cycle[] = [];
  for (let n = 1; n <= stream.cycleCount; n++) {
    const setDate = cycleSetDate(stream, n);
    const candle = candleDate(setDate, species);
    const lockdown = lockdownDate(setDate, species);
    const hatch = hatchDate(setDate, species);
    const pickup = pickupReady(hatch);

    cycles.push({
      cycleNumber: n,
      setDate,
      candleDate: candle,
      lockdownDate: lockdown,
      hatchDate: hatch,
      pickupReady: pickup,
      daysToHatch: diffDays(hatch, today),
      lockdownConflict: lockdownConflict(lockdown, blackouts),
      hatchConflict: hatchConflict(hatch, blackouts),
    });
  }
  return cycles;
}
