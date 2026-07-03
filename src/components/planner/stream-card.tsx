"use client";

import * as React from "react";
import { AlertTriangle, Trash2 } from "lucide-react";

import type { Blackout, Stream } from "@/lib/calc/planner-calc";
import { generateCycles } from "@/lib/calc/planner-calc";
import type { SpeciesDays } from "@/lib/calc/tray-dates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CycleTable } from "@/components/planner/cycle-table";

export interface SpeciesOption {
  id: string;
  name: string;
  hatchDays: number;
  candleDay: number;
  lockdownDay: number;
  pickupDay: number;
}

export interface StreamDraft {
  name: string;
  speciesId: string;
  breedStrain: string;
  firstSetDate: string;
  intervalDays: number;
  cycleCount: number;
}

export interface StreamRow extends StreamDraft {
  id: string;
}

interface StreamCardProps {
  stream: StreamRow;
  speciesOptions: SpeciesOption[];
  blackouts: Blackout[];
  today: string;
  onSave: (id: string, draft: StreamDraft) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

/**
 * Config editor + derived cycle table for a single stream. All regeneration
 * (cycle count, first set date, interval, species change) happens purely
 * client-side via `generateCycles` from planner-calc — no server round-trip
 * until the user explicitly saves the stream config.
 */
export function StreamCard({
  stream,
  speciesOptions,
  blackouts,
  today,
  onSave,
  onDelete,
}: StreamCardProps) {
  const [draft, setDraft] = React.useState<StreamDraft>({
    name: stream.name,
    speciesId: stream.speciesId,
    breedStrain: stream.breedStrain,
    firstSetDate: stream.firstSetDate,
    intervalDays: stream.intervalDays,
    cycleCount: stream.cycleCount,
  });
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const isDirty =
    draft.name !== stream.name ||
    draft.speciesId !== stream.speciesId ||
    draft.breedStrain !== stream.breedStrain ||
    draft.firstSetDate !== stream.firstSetDate ||
    draft.intervalDays !== stream.intervalDays ||
    draft.cycleCount !== stream.cycleCount;

  const selectedSpecies = speciesOptions.find((s) => s.id === draft.speciesId);

  const cycles = React.useMemo(() => {
    if (!selectedSpecies || !draft.firstSetDate || draft.intervalDays < 1) {
      return [];
    }
    const streamInput: Stream = {
      firstSetDate: draft.firstSetDate,
      intervalDays: draft.intervalDays,
      cycleCount: draft.cycleCount,
    };
    const speciesDays: SpeciesDays = {
      candleDay: selectedSpecies.candleDay,
      lockdownDay: selectedSpecies.lockdownDay,
      hatchDays: selectedSpecies.hatchDays,
    };
    return generateCycles(streamInput, speciesDays, blackouts, today);
  }, [selectedSpecies, draft, blackouts, today]);

  const conflictCount = cycles.filter(
    (c) => c.lockdownConflict || c.hatchConflict
  ).length;

  async function handleSave() {
    if (!draft.name || !draft.speciesId || !draft.firstSetDate) {
      setError("Name, species, and first set date are required.");
      return;
    }
    if (draft.intervalDays < 1) {
      setError("Interval must be at least 1 day.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(stream.id, draft);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setSaving(true);
    try {
      await onDelete(stream.id);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor={`stream-name-${stream.id}`}>Stream Name</Label>
          <Input
            id={`stream-name-${stream.id}`}
            value={draft.name}
            onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`stream-species-${stream.id}`}>Species</Label>
          <Select
            value={draft.speciesId}
            onValueChange={(value) =>
              setDraft((d) => ({ ...d, speciesId: value }))
            }
          >
            <SelectTrigger id={`stream-species-${stream.id}`} className="w-full">
              <SelectValue placeholder="Select species" />
            </SelectTrigger>
            <SelectContent>
              {speciesOptions.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor={`stream-breed-${stream.id}`}>Breed / Strain</Label>
          <Input
            id={`stream-breed-${stream.id}`}
            value={draft.breedStrain}
            onChange={(e) =>
              setDraft((d) => ({ ...d, breedStrain: e.target.value }))
            }
            placeholder="Optional"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`stream-first-set-date-${stream.id}`}>First Set Date</Label>
          <Input
            id={`stream-first-set-date-${stream.id}`}
            type="date"
            value={draft.firstSetDate}
            onChange={(e) =>
              setDraft((d) => ({ ...d, firstSetDate: e.target.value }))
            }
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`stream-interval-${stream.id}`}>Interval (days)</Label>
          <Input
            id={`stream-interval-${stream.id}`}
            type="number"
            min={1}
            value={draft.intervalDays}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                intervalDays: Number(e.target.value) || 1,
              }))
            }
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`stream-cycle-count-${stream.id}`}>Cycle Count</Label>
          <Input
            id={`stream-cycle-count-${stream.id}`}
            type="number"
            min={1}
            max={52}
            value={draft.cycleCount}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                cycleCount: Number(e.target.value) || 1,
              }))
            }
          />
        </div>
      </div>

      {error && <p className="text-destructive text-sm">{error}</p>}

      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" disabled={saving || !isDirty} onClick={handleSave}>
          {isDirty ? "Save Changes" : "Saved"}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={saving}
          onClick={handleDelete}
        >
          <Trash2 className="size-4 text-destructive" /> Remove Stream
        </Button>
        {conflictCount > 0 && (
          <span className="text-destructive flex items-center gap-1 text-sm">
            <AlertTriangle className="size-4" />
            {conflictCount} cycle{conflictCount === 1 ? "" : "s"} conflict
            {conflictCount === 1 ? "s" : ""} with a blackout window
          </span>
        )}
      </div>

      <div>
        <h4 className="mb-2 text-sm font-medium text-muted-foreground">
          Generated Cycles
        </h4>
        <CycleTable cycles={cycles} />
      </div>
    </div>
  );
}
