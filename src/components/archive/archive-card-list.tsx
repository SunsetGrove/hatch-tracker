"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateDisplay, formatPct } from "@/lib/utils";
import { hatchDate } from "@/lib/calc/tray-dates";
import { overallHatchPct } from "@/lib/calc/tray-rates";
import type { ArchivedTrayRow } from "@/server/actions/archive";
import type { SpeciesDaysLookup } from "@/components/archive/archive-table";

/**
 * Mobile card-list view of archived trays. Same visual language/badges as
 * the Active Trays cards (species/breed badge, funnel-count summary,
 * hatch-rate badge) but sorted by most-recently-archived first (handled by
 * the query) and with no urgency banners — these are historical records.
 */
export function ArchiveCardList({
  rows,
  speciesDays,
  onCardClick,
  hasActiveFilters,
}: {
  rows: ArchivedTrayRow[];
  speciesDays: SpeciesDaysLookup;
  onCardClick: (tray: ArchivedTrayRow) => void;
  hasActiveFilters: boolean;
}) {
  if (rows.length === 0) {
    return (
      <p className="text-muted-foreground py-8 text-center text-sm lg:hidden">
        {hasActiveFilters
          ? "No archived trays match the current filters."
          : "No archived trays yet. Completed batches will appear here once you move a tray to the archive from Active Trays."}
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden">
      {rows.map((tray) => {
        const species = speciesDays[tray.speciesId];
        const hatch = species ? hatchDate(tray.setDate, species) : null;
        const rate = overallHatchPct(tray.eggsSet, tray.hatched);

        return (
          <Card
            key={tray.id}
            className="cursor-pointer gap-3 py-4"
            onClick={() => onCardClick(tray)}
          >
            <CardContent className="space-y-2 px-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{tray.batchTrayId}</p>
                  <p className="text-muted-foreground text-sm">
                    {tray.speciesName}
                    {tray.breedStrain ? ` — ${tray.breedStrain}` : ""}
                  </p>
                </div>
                <Badge variant="secondary">Archived</Badge>
              </div>

              <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">Set</dt>
                  <dd>{formatDateDisplay(tray.setDate)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">Hatch</dt>
                  <dd>{hatch ? formatDateDisplay(hatch) : "-"}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">Eggs Set</dt>
                  <dd className="tabular-nums">{tray.eggsSet}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">Hatched</dt>
                  <dd className="tabular-nums">{tray.hatched ?? "-"}</dd>
                </div>
              </dl>

              <div className="flex items-center justify-between border-t pt-2">
                <span className="text-muted-foreground text-xs">
                  {tray.pickupDateActual
                    ? `Picked up ${formatDateDisplay(tray.pickupDateActual)}`
                    : "No pickup date recorded"}
                </span>
                <Badge variant="outline">{formatPct(rate)} hatch</Badge>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
