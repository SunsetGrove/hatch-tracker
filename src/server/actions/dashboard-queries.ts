"use server";

import { and, eq, gte, lt, sql } from "drizzle-orm";

import { db } from "@/server/db";
import { trays, sales, speciesRef } from "@/server/db/schema";
import { requireFarmId } from "@/server/auth/session";

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

/** Sum-then-divide rate helper: null when the denominator is 0 (matches the
 * spreadsheet's aggregate-then-divide convention, never an average of
 * per-row rates). Returned as a plain fraction (0..1), not pre-multiplied by
 * 100 — formatting is a presentation concern, consistent with
 * `src/lib/calc/tray-rates.ts`. */
function safeRate(numerator: number, denominator: number): number | null {
  if (!denominator || denominator <= 0) return null;
  return numerator / denominator;
}

export interface RollupRow {
  key: string;
  label: string;
  trays: number;
  eggsSet: number;
  viableAtCandle: number;
  intoLockdown: number;
  hatched: number;
  fertilityPct: number | null;
  hatchOfFertilePct: number | null;
  overallHatchPct: number | null;
}

// ---------------------------------------------------------------------------
// Quick stats
// ---------------------------------------------------------------------------

export interface DashboardStats {
  totalBirdsHatchedAllTime: number;
  ytdBirdsHatched: number;
  activeBatchesNow: number;
  currentlyInLockdown: number;
  totalEggsSetAllTime: number;
  allTimeOverallHatchRate: number | null;
  bestSingleTrayHatchRate: number | null;
  ytdRevenueCents: number;
  year: number;
}

/**
 * All quick stat-card figures, each computed via a real SQL aggregate
 * (COUNT/SUM/MAX) scoped to the current farm — no app-layer loops.
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  const farmId = await requireFarmId();
  const year = new Date().getFullYear();
  const yearStart = `${year}-01-01`;
  const yearEnd = `${year + 1}-01-01`;

  const [
    allTimeHatchedRow,
    ytdHatchedRow,
    activeBatchesRow,
    lockdownRow,
    eggsSetRow,
    bestTrayRow,
    revenueRow,
  ] = await Promise.all([
    // Total Birds Hatched (all-time), archived trays only.
    db
      .select({ total: sql<number>`coalesce(sum(${trays.hatched}), 0)` })
      .from(trays)
      .where(and(eq(trays.farmId, farmId), eq(trays.state, "archived"))),

    // YTD Birds Hatched — same, filtered to trays set this calendar year.
    db
      .select({ total: sql<number>`coalesce(sum(${trays.hatched}), 0)` })
      .from(trays)
      .where(
        and(
          eq(trays.farmId, farmId),
          eq(trays.state, "archived"),
          gte(trays.setDate, yearStart),
          lt(trays.setDate, yearEnd)
        )
      ),

    // Active Batches Right Now: state=active AND status=active.
    db
      .select({ total: sql<number>`count(*)` })
      .from(trays)
      .where(
        and(
          eq(trays.farmId, farmId),
          eq(trays.state, "active"),
          eq(trays.status, "active")
        )
      ),

    // Currently in Lockdown: state=active AND status=lockdown.
    db
      .select({ total: sql<number>`count(*)` })
      .from(trays)
      .where(
        and(
          eq(trays.farmId, farmId),
          eq(trays.state, "active"),
          eq(trays.status, "lockdown")
        )
      ),

    // Total Eggs Set All-Time: active + archived combined (no state filter).
    db
      .select({ total: sql<number>`coalesce(sum(${trays.eggsSet}), 0)` })
      .from(trays)
      .where(eq(trays.farmId, farmId)),

    // Best Single Tray Hatch Rate: MAX(hatched / eggsSet) over archived
    // trays with eggsSet > 0, computed in SQL as a float division.
    db
      .select({
        best: sql<number | null>`max(${trays.hatched}::float / nullif(${trays.eggsSet}, 0))`,
      })
      .from(trays)
      .where(
        and(
          eq(trays.farmId, farmId),
          eq(trays.state, "archived"),
          sql`${trays.eggsSet} > 0`
        )
      ),

    // YTD Revenue: sum(totalSaleCents) from sales where year(saleDate) = current year.
    db
      .select({ total: sql<number>`coalesce(sum(${sales.totalSaleCents}), 0)` })
      .from(sales)
      .where(
        and(
          eq(sales.farmId, farmId),
          gte(sales.saleDate, yearStart),
          lt(sales.saleDate, yearEnd)
        )
      ),
  ]);

  // Overall hatch rate needs both sums from the same archived-tray scope,
  // fetched together so the rate is a true sum-then-divide, not two
  // independently-rounded aggregates.
  const [overallRow] = await db
    .select({
      hatched: sql<number>`coalesce(sum(${trays.hatched}), 0)`,
      eggsSet: sql<number>`coalesce(sum(${trays.eggsSet}), 0)`,
    })
    .from(trays)
    .where(and(eq(trays.farmId, farmId), eq(trays.state, "archived")));

  return {
    totalBirdsHatchedAllTime: Number(allTimeHatchedRow[0]?.total ?? 0),
    ytdBirdsHatched: Number(ytdHatchedRow[0]?.total ?? 0),
    activeBatchesNow: Number(activeBatchesRow[0]?.total ?? 0),
    currentlyInLockdown: Number(lockdownRow[0]?.total ?? 0),
    totalEggsSetAllTime: Number(eggsSetRow[0]?.total ?? 0),
    allTimeOverallHatchRate: safeRate(
      Number(overallRow?.hatched ?? 0),
      Number(overallRow?.eggsSet ?? 0)
    ),
    bestSingleTrayHatchRate:
      bestTrayRow[0]?.best != null ? Number(bestTrayRow[0].best) : null,
    ytdRevenueCents: Number(revenueRow[0]?.total ?? 0),
    year,
  };
}

// ---------------------------------------------------------------------------
// By-species rollup
// ---------------------------------------------------------------------------

/**
 * GROUP BY speciesId over archived trays, plus a Grand Total row (same
 * aggregates with no GROUP BY, just the farm filter). Rates are
 * sum-then-divide, never an average of per-row rates.
 */
export async function getBySpeciesRollup(): Promise<{
  rows: RollupRow[];
  grandTotal: RollupRow;
}> {
  const farmId = await requireFarmId();

  const grouped = await db
    .select({
      speciesId: trays.speciesId,
      speciesName: speciesRef.name,
      trayCount: sql<number>`count(*)`,
      eggsSet: sql<number>`coalesce(sum(${trays.eggsSet}), 0)`,
      viableAtCandle: sql<number>`coalesce(sum(${trays.viableAtCandle}), 0)`,
      intoLockdown: sql<number>`coalesce(sum(${trays.intoLockdown}), 0)`,
      hatched: sql<number>`coalesce(sum(${trays.hatched}), 0)`,
    })
    .from(trays)
    .innerJoin(speciesRef, eq(trays.speciesId, speciesRef.id))
    .where(and(eq(trays.farmId, farmId), eq(trays.state, "archived")))
    .groupBy(trays.speciesId, speciesRef.name)
    .orderBy(speciesRef.name);

  const rows: RollupRow[] = grouped.map((row) => {
    const eggsSet = Number(row.eggsSet);
    const viable = Number(row.viableAtCandle);
    const lockdown = Number(row.intoLockdown);
    const hatched = Number(row.hatched);
    return {
      key: row.speciesId,
      label: row.speciesName,
      trays: Number(row.trayCount),
      eggsSet,
      viableAtCandle: viable,
      intoLockdown: lockdown,
      hatched,
      fertilityPct: safeRate(viable, eggsSet),
      hatchOfFertilePct: safeRate(hatched, lockdown),
      overallHatchPct: safeRate(hatched, eggsSet),
    };
  });

  const [totals] = await db
    .select({
      trayCount: sql<number>`count(*)`,
      eggsSet: sql<number>`coalesce(sum(${trays.eggsSet}), 0)`,
      viableAtCandle: sql<number>`coalesce(sum(${trays.viableAtCandle}), 0)`,
      intoLockdown: sql<number>`coalesce(sum(${trays.intoLockdown}), 0)`,
      hatched: sql<number>`coalesce(sum(${trays.hatched}), 0)`,
    })
    .from(trays)
    .where(and(eq(trays.farmId, farmId), eq(trays.state, "archived")));

  const totalEggsSet = Number(totals?.eggsSet ?? 0);
  const totalViable = Number(totals?.viableAtCandle ?? 0);
  const totalLockdown = Number(totals?.intoLockdown ?? 0);
  const totalHatched = Number(totals?.hatched ?? 0);

  const grandTotal: RollupRow = {
    key: "grand-total",
    label: "Grand Total",
    trays: Number(totals?.trayCount ?? 0),
    eggsSet: totalEggsSet,
    viableAtCandle: totalViable,
    intoLockdown: totalLockdown,
    hatched: totalHatched,
    fertilityPct: safeRate(totalViable, totalEggsSet),
    hatchOfFertilePct: safeRate(totalHatched, totalLockdown),
    overallHatchPct: safeRate(totalHatched, totalEggsSet),
  };

  return { rows, grandTotal };
}

// ---------------------------------------------------------------------------
// By-breed rollup
// ---------------------------------------------------------------------------

/**
 * GROUP BY breedStrain (free text) over archived trays, plus a Grand Total
 * row. Rows with a null/blank breedStrain are grouped under "(Unspecified)"
 * so every archived tray is represented exactly once.
 */
export async function getByBreedRollup(): Promise<{
  rows: RollupRow[];
  grandTotal: RollupRow;
}> {
  const farmId = await requireFarmId();

  const breedKey = sql<string>`coalesce(nullif(trim(${trays.breedStrain}), ''), '(Unspecified)')`;

  const grouped = await db
    .select({
      breedStrain: breedKey,
      trayCount: sql<number>`count(*)`,
      eggsSet: sql<number>`coalesce(sum(${trays.eggsSet}), 0)`,
      viableAtCandle: sql<number>`coalesce(sum(${trays.viableAtCandle}), 0)`,
      intoLockdown: sql<number>`coalesce(sum(${trays.intoLockdown}), 0)`,
      hatched: sql<number>`coalesce(sum(${trays.hatched}), 0)`,
    })
    .from(trays)
    .where(and(eq(trays.farmId, farmId), eq(trays.state, "archived")))
    .groupBy(breedKey)
    .orderBy(breedKey);

  const rows: RollupRow[] = grouped.map((row) => {
    const eggsSet = Number(row.eggsSet);
    const viable = Number(row.viableAtCandle);
    const lockdown = Number(row.intoLockdown);
    const hatched = Number(row.hatched);
    return {
      key: row.breedStrain,
      label: row.breedStrain,
      trays: Number(row.trayCount),
      eggsSet,
      viableAtCandle: viable,
      intoLockdown: lockdown,
      hatched,
      fertilityPct: safeRate(viable, eggsSet),
      hatchOfFertilePct: safeRate(hatched, lockdown),
      overallHatchPct: safeRate(hatched, eggsSet),
    };
  });

  const [totals] = await db
    .select({
      trayCount: sql<number>`count(*)`,
      eggsSet: sql<number>`coalesce(sum(${trays.eggsSet}), 0)`,
      viableAtCandle: sql<number>`coalesce(sum(${trays.viableAtCandle}), 0)`,
      intoLockdown: sql<number>`coalesce(sum(${trays.intoLockdown}), 0)`,
      hatched: sql<number>`coalesce(sum(${trays.hatched}), 0)`,
    })
    .from(trays)
    .where(and(eq(trays.farmId, farmId), eq(trays.state, "archived")));

  const totalEggsSet = Number(totals?.eggsSet ?? 0);
  const totalViable = Number(totals?.viableAtCandle ?? 0);
  const totalLockdown = Number(totals?.intoLockdown ?? 0);
  const totalHatched = Number(totals?.hatched ?? 0);

  const grandTotal: RollupRow = {
    key: "grand-total",
    label: "Grand Total",
    trays: Number(totals?.trayCount ?? 0),
    eggsSet: totalEggsSet,
    viableAtCandle: totalViable,
    intoLockdown: totalLockdown,
    hatched: totalHatched,
    fertilityPct: safeRate(totalViable, totalEggsSet),
    hatchOfFertilePct: safeRate(totalHatched, totalLockdown),
    overallHatchPct: safeRate(totalHatched, totalEggsSet),
  };

  return { rows, grandTotal };
}

// ---------------------------------------------------------------------------
// Monthly hatch summary (current year, Jan-Dec, zero-filled)
// ---------------------------------------------------------------------------

export interface MonthlyRollupRow {
  month: number; // 1-12
  monthLabel: string;
  trays: number;
  eggsSet: number;
  viableAtCandle: number;
  intoLockdown: number;
  hatched: number;
  fertilityPct: number | null;
  overallHatchPct: number | null;
}

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/**
 * GROUP BY month of setDate for the current year, one row per month Jan-Dec.
 * Months with no trays are zero-filled in application code after the query
 * (only months that actually have rows come back from Postgres).
 */
export async function getMonthlyHatchSummary(): Promise<MonthlyRollupRow[]> {
  const farmId = await requireFarmId();
  const year = new Date().getFullYear();
  const yearStart = `${year}-01-01`;
  const yearEnd = `${year + 1}-01-01`;

  const monthExpr = sql<number>`extract(month from ${trays.setDate}::date)::int`;

  const grouped = await db
    .select({
      month: monthExpr,
      trayCount: sql<number>`count(*)`,
      eggsSet: sql<number>`coalesce(sum(${trays.eggsSet}), 0)`,
      viableAtCandle: sql<number>`coalesce(sum(${trays.viableAtCandle}), 0)`,
      intoLockdown: sql<number>`coalesce(sum(${trays.intoLockdown}), 0)`,
      hatched: sql<number>`coalesce(sum(${trays.hatched}), 0)`,
    })
    .from(trays)
    .where(
      and(
        eq(trays.farmId, farmId),
        eq(trays.state, "archived"),
        gte(trays.setDate, yearStart),
        lt(trays.setDate, yearEnd)
      )
    )
    .groupBy(monthExpr);

  const byMonth = new Map(grouped.map((row) => [Number(row.month), row]));

  const result: MonthlyRollupRow[] = [];
  for (let m = 1; m <= 12; m++) {
    const row = byMonth.get(m);
    const eggsSet = Number(row?.eggsSet ?? 0);
    const viable = Number(row?.viableAtCandle ?? 0);
    const lockdown = Number(row?.intoLockdown ?? 0);
    const hatched = Number(row?.hatched ?? 0);
    result.push({
      month: m,
      monthLabel: MONTH_LABELS[m - 1],
      trays: Number(row?.trayCount ?? 0),
      eggsSet,
      viableAtCandle: viable,
      intoLockdown: lockdown,
      hatched,
      fertilityPct: safeRate(viable, eggsSet),
      overallHatchPct: safeRate(hatched, eggsSet),
    });
  }

  return result;
}
