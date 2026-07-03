import type { Metadata } from "next";

import {
  getSalesSummary,
  listSales,
  listSpeciesForSale,
} from "@/server/actions/sales";
import { SalesStatCards } from "@/components/sales/sales-stat-cards";
import { SalesLog } from "@/components/sales/sales-log";
import { NewSaleTrigger } from "@/components/sales/new-sale-trigger";

export const metadata: Metadata = { title: "Sales | Hatch Tracker" };

export default async function SalesPage() {
  const [summary, sales, species] = await Promise.all([
    getSalesSummary(),
    listSales(),
    listSpeciesForSale(),
  ]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Sales</h1>
          <p className="text-muted-foreground">
            Sales log with live-computed totals and balances.
          </p>
        </div>
        <NewSaleTrigger species={species} />
      </div>

      <SalesStatCards
        ytdRevenueCents={summary.ytdRevenueCents}
        ytdBirdsSold={summary.ytdBirdsSold}
        unpaidBalanceCents={summary.unpaidBalanceCents}
      />

      <SalesLog sales={sales} species={species} />
    </div>
  );
}
