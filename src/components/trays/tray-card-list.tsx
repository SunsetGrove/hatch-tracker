"use client";

import * as React from "react";
import { Minus, MoreHorizontal, Plus } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TrayStatusBadge } from "@/components/trays/tray-status-badge";
import { TrayWarningBadges } from "@/components/trays/tray-warning-badges";
import {
  computeTrayDerived,
  formatPct,
  urgencyRank,
  type TrayWithSpecies,
} from "@/components/trays/tray-derived";
import { updateTrayField } from "@/server/actions/trays";
import type { TrayFieldPatchInput } from "@/lib/validation/tray.schema";

interface TrayCardListProps {
  trays: TrayWithSpecies[];
  onPatchTray: (trayId: string, patch: Partial<TrayWithSpecies>) => void;
  onRequestArchive: (tray: TrayWithSpecies) => void;
}

export function TrayCardList({
  trays,
  onPatchTray,
  onRequestArchive,
}: TrayCardListProps) {
  const sorted = React.useMemo(() => {
    return [...trays].sort((a, b) => {
      const derivedA = computeTrayDerived(a, a.species);
      const derivedB = computeTrayDerived(b, b.species);
      const rankDiff = urgencyRank(a, derivedA) - urgencyRank(b, derivedB);
      if (rankDiff !== 0) return rankDiff;
      return derivedA.daysToHatch - derivedB.daysToHatch;
    });
  }, [trays]);

  return (
    <div className="space-y-3">
      {sorted.map((tray) => (
        <TrayCard
          key={tray.id}
          tray={tray}
          onPatchTray={onPatchTray}
          onRequestArchive={onRequestArchive}
        />
      ))}
    </div>
  );
}

const FUNNEL_FIELDS: {
  field: TrayFieldPatchInput["field"];
  label: string;
}[] = [
  { field: "eggsSet", label: "Eggs Set" },
  { field: "viableAtCandle", label: "Viable @ Candle" },
  { field: "intoLockdown", label: "Into Lockdown" },
  { field: "hatched", label: "Hatched" },
  { field: "deadInShell", label: "Dead in Shell" },
  { field: "culledWeak", label: "Culled/Weak" },
];

function TrayCard({
  tray,
  onPatchTray,
  onRequestArchive,
}: {
  tray: TrayWithSpecies;
  onPatchTray: (trayId: string, patch: Partial<TrayWithSpecies>) => void;
  onRequestArchive: (tray: TrayWithSpecies) => void;
}) {
  const derived = computeTrayDerived(tray, tray.species);

  const dayLine = derived.hatchOverdue
    ? `Hatched ${Math.abs(derived.daysToHatch)}d ago (expected)`
    : `Day ${derived.incubationDay} — Hatch in ${derived.daysToHatch}d`;

  async function stepFunnelField(
    field: TrayFieldPatchInput["field"],
    current: number | null,
    delta: number
  ) {
    const next = Math.max(0, (current ?? 0) + delta);
    const previous = current;
    onPatchTray(tray.id, { [field]: next } as Partial<TrayWithSpecies>);

    const result = await updateTrayField(tray.id, { field, value: next });
    if (!result.success) {
      onPatchTray(tray.id, { [field]: previous } as Partial<TrayWithSpecies>);
      toast.error(result.error ?? "Failed to save");
    }
  }

  return (
    <Card>
      <CardHeader className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold">{tray.batchTrayId}</h3>
              <Badge variant="outline">{tray.species.name}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{dayLine}</p>
          </div>
          <div className="flex items-center gap-1">
            <TrayStatusBadge status={tray.status} />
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
          </div>
        </div>
        <TrayWarningBadges derived={derived} />
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="secondary">
            Fertility {formatPct(derived.fertilityPct)}
          </Badge>
          <Badge variant="secondary">
            Hatch/Fertile {formatPct(derived.hatchOfFertilePct)}
          </Badge>
          <Badge variant="secondary">
            Overall {formatPct(derived.overallHatchPct)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {FUNNEL_FIELDS.map(({ field, label }) => {
            const value = (tray[field] as number | null) ?? 0;
            return (
              <div
                key={field}
                className="flex flex-col items-center gap-1 rounded-md border p-2"
              >
                <span className="text-xs text-muted-foreground">{label}</span>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    className="size-7"
                    onClick={() => stepFunnelField(field, tray[field] as number | null, -1)}
                    aria-label={`Decrease ${label}`}
                  >
                    <Minus className="size-3" />
                  </Button>
                  <span className="w-8 text-center text-sm font-medium tabular-nums">
                    {value}
                  </span>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    className="size-7"
                    onClick={() => stepFunnelField(field, tray[field] as number | null, 1)}
                    aria-label={`Increase ${label}`}
                  >
                    <Plus className="size-3" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        <Accordion type="single" collapsible>
          <AccordionItem value="details" className="border-b-0">
            <AccordionTrigger className="py-1 text-sm">Details</AccordionTrigger>
            <AccordionContent className="space-y-3 text-sm">
              <div>
                <h4 className="font-medium text-muted-foreground">Dates</h4>
                <p>Set: {tray.setDate}</p>
                <p>Candle: {derived.candleDate}</p>
                <p>Lockdown: {derived.lockdownDate}</p>
                <p>Hatch: {derived.hatchDate}</p>
                <p>Pickup Ready: {derived.pickupReady}</p>
              </div>
              <div>
                <h4 className="font-medium text-muted-foreground">Source</h4>
                <p>Breed/Strain: {tray.breedStrain ?? "-"}</p>
                <p>Egg Source: {tray.eggSource ?? "-"}</p>
                <p>Egg Age at Set: {tray.eggAgeAtSetDays ?? "-"} days</p>
                {tray.sourceNotes && <p>Source Notes: {tray.sourceNotes}</p>}
              </div>
              <div>
                <h4 className="font-medium text-muted-foreground">
                  Incubator Settings
                </h4>
                <p>Temp: {tray.incTempF ?? "-"}</p>
                <p>Humidity: {tray.incHumidityPct ?? "-"}%</p>
                <p>Lockdown Humidity: {tray.lockdownHumidityPct ?? "-"}%</p>
              </div>
              {tray.notes && (
                <div>
                  <h4 className="font-medium text-muted-foreground">Notes</h4>
                  <p>{tray.notes}</p>
                </div>
              )}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}
