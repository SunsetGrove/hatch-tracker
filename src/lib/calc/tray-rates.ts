/**
 * Tray funnel-rate calculations. All divide-by-zero (or negative/zero
 * denominator) cases return `null` rather than NaN/Infinity so callers can
 * render "-" instead of a bogus number.
 *
 * Rates are returned as plain fractions (0..1), not pre-multiplied by 100 —
 * formatting as a percentage is a presentation concern for the caller.
 */

/** viableAtCandle / eggsSet */
export function fertilityPct(
  eggsSet: number,
  viableAtCandle: number | null | undefined
): number | null {
  if (!eggsSet || eggsSet <= 0 || viableAtCandle == null) return null;
  return viableAtCandle / eggsSet;
}

/** hatched / intoLockdown */
export function hatchOfFertilePct(
  intoLockdown: number | null | undefined,
  hatched: number | null | undefined
): number | null {
  if (!intoLockdown || intoLockdown <= 0 || hatched == null) return null;
  return hatched / intoLockdown;
}

/** hatched / eggsSet */
export function overallHatchPct(
  eggsSet: number,
  hatched: number | null | undefined
): number | null {
  if (!eggsSet || eggsSet <= 0 || hatched == null) return null;
  return hatched / eggsSet;
}
