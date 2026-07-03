"use client";

import { MoreHorizontal } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  EditableDateCell,
  EditableNumberCell,
  EditableStatusCell,
} from "@/components/trays/editable-cell";
import { TrayWarningBadges } from "@/components/trays/tray-warning-badges";
import {
  computeTrayDerived,
  formatPct,
  formatShortDate,
  type TrayWithSpecies,
} from "@/components/trays/tray-derived";
import type { ColumnGroupId } from "@/components/trays/column-groups";

interface TraysTableProps {
  trays: TrayWithSpecies[];
  columnGroups: Record<ColumnGroupId, boolean>;
  onPatchTray: (trayId: string, patch: Partial<TrayWithSpecies>) => void;
  onRequestArchive: (tray: TrayWithSpecies) => void;
}

export function TraysTable({
  trays,
  columnGroups,
  onPatchTray,
  onRequestArchive,
}: TraysTableProps) {
  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="sticky left-0 z-10 bg-background">
              Batch / Tray ID
            </TableHead>
            <TableHead>Species</TableHead>
            <TableHead>Set Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Warnings</TableHead>
            {columnGroups.dates && (
              <>
                <TableHead>Candle Date</TableHead>
                <TableHead>Lockdown Date</TableHead>
                <TableHead>Hatch Date</TableHead>
                <TableHead>Pickup Ready</TableHead>
                <TableHead>Inc. Day</TableHead>
                <TableHead>Days to Hatch</TableHead>
              </>
            )}
            {columnGroups.funnelCounts && (
              <>
                <TableHead>Eggs Set</TableHead>
                <TableHead>Viable @ Candle</TableHead>
                <TableHead>Into Lockdown</TableHead>
                <TableHead>Hatched</TableHead>
                <TableHead>Dead in Shell</TableHead>
                <TableHead>Culled/Weak</TableHead>
              </>
            )}
            {columnGroups.rates && (
              <>
                <TableHead>Fertility %</TableHead>
                <TableHead>Hatch of Fertile %</TableHead>
                <TableHead>Overall Hatch %</TableHead>
              </>
            )}
            {columnGroups.incubatorSettings && (
              <>
                <TableHead>Inc Temp</TableHead>
                <TableHead>Inc Humidity</TableHead>
                <TableHead>Lockdown Humidity</TableHead>
              </>
            )}
            {columnGroups.notes && (
              <>
                <TableHead>Breed/Strain</TableHead>
                <TableHead>Egg Source</TableHead>
                <TableHead>Source Notes</TableHead>
                <TableHead>Notes</TableHead>
              </>
            )}
            <TableHead className="sticky right-0 z-10 bg-background text-right">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {trays.map((tray) => {
            const derived = computeTrayDerived(tray, tray.species);
            return (
              <TableRow key={tray.id}>
                <TableCell className="sticky left-0 z-10 bg-background font-medium">
                  {tray.batchTrayId}
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{tray.species.name}</Badge>
                </TableCell>
                <TableCell>
                  <EditableDateCell
                    trayId={tray.id}
                    value={tray.setDate}
                    onOptimisticUpdate={(next) =>
                      onPatchTray(tray.id, { setDate: next })
                    }
                  />
                </TableCell>
                <TableCell>
                  <EditableStatusCell
                    trayId={tray.id}
                    value={tray.status}
                    onOptimisticUpdate={(next) =>
                      onPatchTray(tray.id, { status: next })
                    }
                  />
                </TableCell>
                <TableCell>
                  <TrayWarningBadges derived={derived} />
                </TableCell>
                {columnGroups.dates && (
                  <>
                    <TableCell>{formatShortDate(derived.candleDate)}</TableCell>
                    <TableCell>{formatShortDate(derived.lockdownDate)}</TableCell>
                    <TableCell>{formatShortDate(derived.hatchDate)}</TableCell>
                    <TableCell>{formatShortDate(derived.pickupReady)}</TableCell>
                    <TableCell>{derived.incubationDay}</TableCell>
                    <TableCell>{derived.daysToHatch}</TableCell>
                  </>
                )}
                {columnGroups.funnelCounts && (
                  <>
                    <TableCell>
                      <EditableNumberCell
                        trayId={tray.id}
                        field="eggsSet"
                        value={tray.eggsSet}
                        onOptimisticUpdate={(next) =>
                          onPatchTray(tray.id, { eggsSet: next ?? 0 })
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <EditableNumberCell
                        trayId={tray.id}
                        field="viableAtCandle"
                        value={tray.viableAtCandle}
                        onOptimisticUpdate={(next) =>
                          onPatchTray(tray.id, { viableAtCandle: next })
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <EditableNumberCell
                        trayId={tray.id}
                        field="intoLockdown"
                        value={tray.intoLockdown}
                        onOptimisticUpdate={(next) =>
                          onPatchTray(tray.id, { intoLockdown: next })
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <EditableNumberCell
                        trayId={tray.id}
                        field="hatched"
                        value={tray.hatched}
                        onOptimisticUpdate={(next) =>
                          onPatchTray(tray.id, { hatched: next })
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <EditableNumberCell
                        trayId={tray.id}
                        field="deadInShell"
                        value={tray.deadInShell}
                        onOptimisticUpdate={(next) =>
                          onPatchTray(tray.id, { deadInShell: next })
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <EditableNumberCell
                        trayId={tray.id}
                        field="culledWeak"
                        value={tray.culledWeak}
                        onOptimisticUpdate={(next) =>
                          onPatchTray(tray.id, { culledWeak: next })
                        }
                      />
                    </TableCell>
                  </>
                )}
                {columnGroups.rates && (
                  <>
                    <TableCell>{formatPct(derived.fertilityPct)}</TableCell>
                    <TableCell>{formatPct(derived.hatchOfFertilePct)}</TableCell>
                    <TableCell>{formatPct(derived.overallHatchPct)}</TableCell>
                  </>
                )}
                {columnGroups.incubatorSettings && (
                  <>
                    <TableCell>{tray.incTempF ?? "-"}</TableCell>
                    <TableCell>{tray.incHumidityPct ?? "-"}</TableCell>
                    <TableCell>{tray.lockdownHumidityPct ?? "-"}</TableCell>
                  </>
                )}
                {columnGroups.notes && (
                  <>
                    <TableCell>{tray.breedStrain ?? "-"}</TableCell>
                    <TableCell>{tray.eggSource ?? "-"}</TableCell>
                    <TableCell
                      className="max-w-[200px] truncate text-muted-foreground"
                      title={tray.sourceNotes ?? undefined}
                    >
                      {tray.sourceNotes ?? "-"}
                    </TableCell>
                    <TableCell
                      className="max-w-[200px] truncate text-muted-foreground"
                      title={tray.notes ?? undefined}
                    >
                      {tray.notes ?? "-"}
                    </TableCell>
                  </>
                )}
                <TableCell className="sticky right-0 z-10 bg-background text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7"
                        aria-label={`Actions for ${tray.batchTrayId}`}
                      >
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={() => onRequestArchive(tray)}>
                        Move to Archive
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
