"use client";

import * as React from "react";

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
import type { SpeciesOption, StreamDraft } from "@/components/planner/stream-card";

interface NewStreamFormProps {
  speciesOptions: SpeciesOption[];
  defaultName: string;
  onCreate: (draft: StreamDraft) => Promise<void>;
  onCancel: () => void;
}

export function NewStreamForm({
  speciesOptions,
  defaultName,
  onCreate,
  onCancel,
}: NewStreamFormProps) {
  const [draft, setDraft] = React.useState<StreamDraft>({
    name: defaultName,
    speciesId: speciesOptions[0]?.id ?? "",
    breedStrain: "",
    firstSetDate: "",
    intervalDays: 14,
    cycleCount: 12,
  });
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function submit() {
    if (!draft.name || !draft.speciesId || !draft.firstSetDate) {
      setError("Name, species, and first set date are required.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      await onCreate(draft);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-3 rounded-lg border p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor="stream-name">Stream Name</Label>
          <Input
            id="stream-name"
            autoFocus
            value={draft.name}
            onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="stream-species">Species</Label>
          <Select
            value={draft.speciesId}
            onValueChange={(value) =>
              setDraft((d) => ({ ...d, speciesId: value }))
            }
          >
            <SelectTrigger id="stream-species" className="w-full">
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
          <Label htmlFor="stream-breed">Breed / Strain</Label>
          <Input
            id="stream-breed"
            value={draft.breedStrain}
            onChange={(e) =>
              setDraft((d) => ({ ...d, breedStrain: e.target.value }))
            }
            placeholder="Optional"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="stream-first-set-date">First Set Date</Label>
          <Input
            id="stream-first-set-date"
            type="date"
            value={draft.firstSetDate}
            onChange={(e) =>
              setDraft((d) => ({ ...d, firstSetDate: e.target.value }))
            }
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="stream-interval">Interval (days)</Label>
          <Input
            id="stream-interval"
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
          <Label htmlFor="stream-cycle-count">Cycle Count</Label>
          <Input
            id="stream-cycle-count"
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
      <div className="flex gap-2">
        <Button size="sm" disabled={pending} onClick={submit}>
          Create Stream
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={pending}
          onClick={onCancel}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}
