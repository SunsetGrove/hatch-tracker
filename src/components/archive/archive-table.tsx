"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateDisplay, formatPct } from "@/lib/utils";
import { hatchDate } from "@/lib/calc/tray-dates";
import { overallHatchPct } from "@/lib/calc/tray-rates";
import type { ArchivedTrayRow } from "@/server/actions/archive";

export interface SpeciesDaysLookup {
  [speciesId: string]: { candleDay: number; lockdownDay: number; hatchDays: number };
}

/**
 * Desktop table view of archived trays — sortable/filterable via the
 * filter bar above it, row click opens the edit Dialog. No inline funnel
 * editing (that's the Active Trays screen); this is a read+correct view.
 */
export function ArchiveTable({
  rows,
  speciesDays,
  onRowClick,
  hasActiveFilters,
}: {
  rows: ArchivedTrayRow[];
  speciesDays: SpeciesDaysLookup;
  onRowClick: (tray: ArchivedTrayRow) => void;
  hasActiveFilters: boolean;
}) {
  return (
    <div className="hidden overflow-hidden rounded-lg border lg:block">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Batch / Tray ID</TableHead>
            <TableHead>Species</TableHead>
            <TableHead>Breed / Strain</TableHead>
            <TableHead>Set Date</TableHead>
            <TableHead>Hatch Date</TableHead>
            <TableHead className="text-right">Eggs Set</TableHead>
            <TableHead className="text-right">Hatched</TableHead>
            <TableHead className="text-right">Overall %</TableHead>
            <TableHead>Pickup Date</TableHead>
            <TableHead>Season/Year</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((tray) => {
            const species = speciesDays[tray.speciesId];
            const hatch = species ? hatchDate(tray.setDate, species) : null;
            const rate = overallHatchPct(tray.eggsSet, tray.hatched);
            return (
              <TableRow
                key={tray.id}
                className="cursor-pointer"
                onClick={() => onRowClick(tray)}
              >
                <TableCell className="font-medium">{tray.batchTrayId}</TableCell>
                <TableCell>{tray.speciesName}</TableCell>
                <TableCell>{tray.breedStrain ?? "-"}</TableCell>
                <TableCell>{formatDateDisplay(tray.setDate)}</TableCell>
                <TableCell>{hatch ? formatDateDisplay(hatch) : "-"}</TableCell>
                <TableCell className="text-right tabular-nums">{tray.eggsSet}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {tray.hatched ?? "-"}
                </TableCell>
                <TableCell className="text-right tabular-nums">{formatPct(rate)}</TableCell>
                <TableCell>{formatDateDisplay(tray.pickupDateActual)}</TableCell>
                <TableCell>{tray.archiveSeasonYear ?? "-"}</TableCell>
              </TableRow>
            );
          })}
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={10} className="text-muted-foreground text-center py-8">
                {hasActiveFilters
                  ? "No archived trays match the current filters."
                  : "No archived trays yet. Completed batches will appear here once you move a tray to the archive from Active Trays."}
              </TableCell>
            </TableRow>
          ) : null}
        </TableBody>
      </Table>
    </div>
  );
}
