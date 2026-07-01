"use client";

import * as React from "react";
import { format, parseISO } from "date-fns";
import { AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";

import type { Cycle } from "@/lib/calc/planner-calc";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

function formatDisplay(dateStr: string): string {
  try {
    return format(parseISO(dateStr), "MMM d, yyyy");
  } catch {
    return dateStr;
  }
}

function DaysToHatch({ value }: { value: number }) {
  const label =
    value === 0 ? "Today" : value > 0 ? `${value}d` : `${Math.abs(value)}d ago`;
  return (
    <span
      className={cn(
        value < 0 && "text-muted-foreground",
        value >= 0 && value <= 2 && "font-semibold text-amber-600"
      )}
    >
      {label}
    </span>
  );
}

function ConflictBadges({ cycle }: { cycle: Cycle }) {
  if (!cycle.lockdownConflict && !cycle.hatchConflict) return null;
  return (
    <div className="flex flex-wrap gap-1">
      {cycle.lockdownConflict && (
        <Badge variant="destructive" className="gap-1">
          <AlertTriangle className="size-3" /> Lockdown in blackout
        </Badge>
      )}
      {cycle.hatchConflict && (
        <Badge variant="destructive" className="gap-1">
          <AlertTriangle className="size-3" /> Hatch in blackout
        </Badge>
      )}
    </div>
  );
}

interface CycleTableProps {
  cycles: Cycle[];
}

/**
 * Desktop: full multi-column table. Mobile: a vertically stacked list of
 * tappable "chips" (Cycle # + Set Date + conflict icon) that expand in place
 * to reveal the full date breakdown for that cycle.
 */
export function CycleTable({ cycles }: CycleTableProps) {
  const [expandedCycle, setExpandedCycle] = React.useState<number | null>(
    null
  );

  if (cycles.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        No cycles to show — check the stream&apos;s cycle count.
      </p>
    );
  }

  return (
    <div>
      {/* Desktop table */}
      <div className="hidden lg:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cycle #</TableHead>
              <TableHead>Set Date</TableHead>
              <TableHead>Candle Date</TableHead>
              <TableHead>Lockdown Date</TableHead>
              <TableHead>Hatch Date</TableHead>
              <TableHead>Pickup Ready</TableHead>
              <TableHead>Days to Hatch</TableHead>
              <TableHead>Conflicts</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cycles.map((cycle) => (
              <TableRow
                key={cycle.cycleNumber}
                className={cn(
                  (cycle.lockdownConflict || cycle.hatchConflict) &&
                    "bg-destructive/5"
                )}
              >
                <TableCell className="font-medium">
                  {cycle.cycleNumber}
                </TableCell>
                <TableCell>{formatDisplay(cycle.setDate)}</TableCell>
                <TableCell>{formatDisplay(cycle.candleDate)}</TableCell>
                <TableCell
                  className={cn(cycle.lockdownConflict && "text-destructive")}
                >
                  {formatDisplay(cycle.lockdownDate)}
                </TableCell>
                <TableCell
                  className={cn(cycle.hatchConflict && "text-destructive")}
                >
                  {formatDisplay(cycle.hatchDate)}
                </TableCell>
                <TableCell>{formatDisplay(cycle.pickupReady)}</TableCell>
                <TableCell>
                  <DaysToHatch value={cycle.daysToHatch} />
                </TableCell>
                <TableCell>
                  <ConflictBadges cycle={cycle} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile: stacked chips, tap to expand */}
      <div className="space-y-2 lg:hidden">
        {cycles.map((cycle) => {
          const isOpen = expandedCycle === cycle.cycleNumber;
          const hasConflict = cycle.lockdownConflict || cycle.hatchConflict;
          return (
            <div
              key={cycle.cycleNumber}
              className={cn(
                "rounded-lg border",
                hasConflict && "border-destructive/50 bg-destructive/5"
              )}
            >
              <button
                type="button"
                className="flex w-full items-center justify-between gap-2 p-3 text-left"
                onClick={() =>
                  setExpandedCycle(isOpen ? null : cycle.cycleNumber)
                }
              >
                <span className="flex items-center gap-2">
                  <span className="font-medium">Cycle {cycle.cycleNumber}</span>
                  <span className="text-muted-foreground text-sm">
                    {formatDisplay(cycle.setDate)}
                  </span>
                  {hasConflict && (
                    <AlertTriangle className="size-4 text-destructive" />
                  )}
                </span>
                {isOpen ? (
                  <ChevronUp className="size-4 shrink-0" />
                ) : (
                  <ChevronDown className="size-4 shrink-0" />
                )}
              </button>
              {isOpen && (
                <div className="space-y-2 border-t p-3 text-sm">
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    <span className="text-muted-foreground">Set Date</span>
                    <span>{formatDisplay(cycle.setDate)}</span>
                    <span className="text-muted-foreground">Candle Date</span>
                    <span>{formatDisplay(cycle.candleDate)}</span>
                    <span className="text-muted-foreground">
                      Lockdown Date
                    </span>
                    <span
                      className={cn(
                        cycle.lockdownConflict && "text-destructive"
                      )}
                    >
                      {formatDisplay(cycle.lockdownDate)}
                    </span>
                    <span className="text-muted-foreground">Hatch Date</span>
                    <span
                      className={cn(cycle.hatchConflict && "text-destructive")}
                    >
                      {formatDisplay(cycle.hatchDate)}
                    </span>
                    <span className="text-muted-foreground">
                      Pickup Ready
                    </span>
                    <span>{formatDisplay(cycle.pickupReady)}</span>
                    <span className="text-muted-foreground">
                      Days to Hatch
                    </span>
                    <DaysToHatch value={cycle.daysToHatch} />
                  </div>
                  <ConflictBadges cycle={cycle} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
