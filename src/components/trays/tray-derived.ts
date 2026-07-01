/**
 * Thin glue between the raw `Tray` + `SpeciesRef` row shapes and the pure
 * calc functions in `src/lib/calc/`. Not a reimplementation of any
 * date/rate math — just bundles the per-tray derived values (dates, rates,
 * warning flags) into one object so both the desktop table and mobile
 * card renderers can compute once and read many times.
 */
import {
  candleDate as calcCandleDate,
  lockdownDate as calcLockdownDate,
  hatchDate as calcHatchDate,
  pickupReady as calcPickupReady,
  incubationDay as calcIncubationDay,
  daysToHatch as calcDaysToHatch,
  lockdownSoon as calcLockdownSoon,
  hatchOverdue as calcHatchOverdue,
  hatchImminent as calcHatchImminent,
  hatchLate as calcHatchLate,
  todayDateString,
  type TrayStatus,
} from "@/lib/calc/tray-dates";
import {
  fertilityPct,
  hatchOfFertilePct,
  overallHatchPct,
} from "@/lib/calc/tray-rates";
import type { Tray, SpeciesRef } from "@/types";

export interface TrayWithSpecies extends Tray {
  species: SpeciesRef;
}

export interface TrayDerived {
  candleDate: string;
  lockdownDate: string;
  hatchDate: string;
  pickupReady: string;
  incubationDay: number;
  daysToHatch: number;
  fertilityPct: number | null;
  hatchOfFertilePct: number | null;
  overallHatchPct: number | null;
  lockdownSoon: boolean;
  hatchOverdue: boolean;
  hatchImminent: boolean;
  hatchLate: boolean;
}

export function computeTrayDerived(
  tray: Pick<
    Tray,
    | "setDate"
    | "status"
    | "eggsSet"
    | "viableAtCandle"
    | "intoLockdown"
    | "hatched"
  >,
  species: Pick<SpeciesRef, "candleDay" | "lockdownDay" | "hatchDays">,
  today: string = todayDateString()
): TrayDerived {
  const candle = calcCandleDate(tray.setDate, species);
  const lockdown = calcLockdownDate(tray.setDate, species);
  const hatch = calcHatchDate(tray.setDate, species);
  const pickup = calcPickupReady(hatch);
  const daysToHatchValue = calcDaysToHatch(hatch, today);

  return {
    candleDate: candle,
    lockdownDate: lockdown,
    hatchDate: hatch,
    pickupReady: pickup,
    incubationDay: calcIncubationDay(today, tray.setDate),
    daysToHatch: daysToHatchValue,
    fertilityPct: fertilityPct(tray.eggsSet, tray.viableAtCandle),
    hatchOfFertilePct: hatchOfFertilePct(tray.intoLockdown, tray.hatched),
    overallHatchPct: overallHatchPct(tray.eggsSet, tray.hatched),
    lockdownSoon: calcLockdownSoon(tray.status as TrayStatus, lockdown, today),
    hatchOverdue: calcHatchOverdue(tray.status as TrayStatus, hatch, today),
    hatchImminent: calcHatchImminent(daysToHatchValue),
    hatchLate: calcHatchLate(daysToHatchValue),
  };
}

/** Format a fraction (0..1 or null) as a percentage string, "-" when null. */
export function formatPct(value: number | null): string {
  if (value == null) return "-";
  return `${Math.round(value * 100)}%`;
}

/** Format a "YYYY-MM-DD" date string for compact display (e.g. "Jul 3"). */
export function formatShortDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Urgency sort ordering for the mobile card list, per the plan:
 * overdue-hatch first, then imminent-hatch, then in-lockdown, then active,
 * then complete.
 */
export function urgencyRank(tray: Tray, derived: TrayDerived): number {
  if (derived.hatchOverdue) return 0;
  if (derived.hatchImminent) return 1;
  if (tray.status === "lockdown") return 2;
  if (tray.status === "active") return 3;
  return 4; // complete
}
