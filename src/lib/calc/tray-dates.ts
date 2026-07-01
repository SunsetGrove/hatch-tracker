/**
 * Pure, framework-free date-math helpers for tray milestone calculations.
 *
 * All dates are represented as `YYYY-MM-DD` strings (day granularity, no
 * time-of-day, no timezone) to match the `date` columns in the schema and to
 * avoid timezone-related off-by-one bugs. Internally we parse them as UTC
 * midnight so arithmetic is unambiguous regardless of the server's local TZ.
 */

export type DateString = string; // "YYYY-MM-DD"

/** Parse a "YYYY-MM-DD" string into a UTC Date at midnight. */
function parseDate(dateStr: DateString): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day)
  ) {
    throw new Error(`Invalid date string: ${dateStr}`);
  }
  return new Date(Date.UTC(year, month - 1, day));
}

/** Format a UTC Date back to a "YYYY-MM-DD" string. */
function formatDate(date: Date): DateString {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Add (or subtract, with a negative value) whole days to a date string. */
export function addDays(dateStr: DateString, days: number): DateString {
  const date = parseDate(dateStr);
  date.setUTCDate(date.getUTCDate() + days);
  return formatDate(date);
}

/** Whole-day difference `to - from` (positive when `to` is later). */
export function diffDays(to: DateString, from: DateString): number {
  const MS_PER_DAY = 24 * 60 * 60 * 1000;
  const toDate = parseDate(to);
  const fromDate = parseDate(from);
  return Math.round((toDate.getTime() - fromDate.getTime()) / MS_PER_DAY);
}

/** Get today as a "YYYY-MM-DD" string (UTC, day granularity). */
export function todayDateString(): DateString {
  return formatDate(new Date());
}

// ---------------------------------------------------------------------------
// Species shape needed for the milestone calculators.
// ---------------------------------------------------------------------------

export interface SpeciesDays {
  candleDay: number;
  lockdownDay: number;
  hatchDays: number;
}

export function candleDate(setDate: DateString, species: SpeciesDays): DateString {
  return addDays(setDate, species.candleDay);
}

export function lockdownDate(
  setDate: DateString,
  species: SpeciesDays
): DateString {
  return addDays(setDate, species.lockdownDay);
}

export function hatchDate(setDate: DateString, species: SpeciesDays): DateString {
  return addDays(setDate, species.hatchDays);
}

/** Pickup is ready one day after the hatch date. */
export function pickupReady(hatchDateStr: DateString): DateString {
  return addDays(hatchDateStr, 1);
}

/** Current incubation day, 1-indexed, floored at 1 (never goes below day 1). */
export function incubationDay(today: DateString, setDate: DateString): number {
  return Math.max(1, diffDays(today, setDate) + 1);
}

/** Days remaining until hatch (negative once hatch date has passed). */
export function daysToHatch(hatchDateStr: DateString, today: DateString): number {
  return diffDays(hatchDateStr, today);
}

// ---------------------------------------------------------------------------
// Warning flags
// ---------------------------------------------------------------------------

export type TrayStatus = "active" | "lockdown" | "complete";

/** True when lockdown is between 0 and 2 days out (inclusive) and not yet complete. */
export function lockdownSoon(
  status: TrayStatus,
  lockdownDateStr: DateString,
  today: DateString
): boolean {
  if (status === "complete") return false;
  const days = diffDays(lockdownDateStr, today);
  return days >= 0 && days <= 2;
}

/** True when hatch date has passed and the tray isn't marked complete. */
export function hatchOverdue(
  status: TrayStatus,
  hatchDateStr: DateString,
  today: DateString
): boolean {
  if (status === "complete") return false;
  return diffDays(today, hatchDateStr) > 0;
}

/** True when hatch is between 0 and 2 days out (inclusive), regardless of status. */
export function hatchImminent(daysToHatchValue: number): boolean {
  return daysToHatchValue >= 0 && daysToHatchValue <= 2;
}

/** True when hatch date is in the past (days-to-hatch is negative). */
export function hatchLate(daysToHatchValue: number): boolean {
  return daysToHatchValue < 0;
}
