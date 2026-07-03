import type { Metadata } from "next";

import { StatCard } from "@/components/dashboard/stat-card";
import { RollupTable } from "@/components/dashboard/rollup-table";
import { MonthlySummaryTable } from "@/components/dashboard/monthly-summary-table";
import { formatCents, formatPct } from "@/lib/utils";
import {
  getBySpeciesRollup,
  getByBreedRollup,
  getDashboardStats,
  getMonthlyHatchSummary,
} from "@/server/actions/dashboard-queries";

export const metadata: Metadata = { title: "Dashboard | Hatch Tracker" };

export default async function DashboardPage() {
  const [stats, bySpecies, byBreed, monthly] = await Promise.all([
    getDashboardStats(),
    getBySpeciesRollup(),
    getByBreedRollup(),
    getMonthlyHatchSummary(),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Fully derived from your trays and sales data — no manual entry
          here, just real-time SQL rollups.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
        <StatCard label="Total Birds Hatched" value={String(stats.totalBirdsHatchedAllTime)} sublabel="All-time" />
        <StatCard
          label="YTD Birds Hatched"
          value={String(stats.ytdBirdsHatched)}
          sublabel={String(stats.year)}
        />
        <StatCard label="Active Batches" value={String(stats.activeBatchesNow)} sublabel="Right now" />
        <StatCard label="In Lockdown" value={String(stats.currentlyInLockdown)} sublabel="Right now" />
        <StatCard label="Total Eggs Set" value={String(stats.totalEggsSetAllTime)} sublabel="All-time" />
        <StatCard
          label="Overall Hatch Rate"
          value={formatPct(stats.allTimeOverallHatchRate)}
          sublabel="All-time"
        />
        <StatCard
          label="Best Tray Rate"
          value={formatPct(stats.bestSingleTrayHatchRate)}
          sublabel="Single best tray"
        />
        <StatCard
          label="YTD Revenue"
          value={formatCents(stats.ytdRevenueCents)}
          sublabel={String(stats.year)}
        />
      </div>

      <RollupTable
        title="By Species"
        description="Archived trays grouped by species. Rates are sum-then-divide across all trays, not an average of each tray's rate."
        rows={bySpecies.rows}
        grandTotal={bySpecies.grandTotal}
        groupLabel="Species"
      />

      <RollupTable
        title="By Breed / Strain"
        description="Archived trays grouped by breed/strain as entered on each tray."
        rows={byBreed.rows}
        grandTotal={byBreed.grandTotal}
        groupLabel="Breed / Strain"
      />

      <MonthlySummaryTable rows={monthly} year={stats.year} />
    </div>
  );
}
