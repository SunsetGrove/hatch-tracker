"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import type { z } from "zod";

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
import {
  archivedTrayEditSchema,
  type ArchivedTrayEditInput,
} from "@/lib/validation/tray.schema";
import { updateArchivedTray } from "@/server/actions/archive";
import type { ArchivedTrayRow } from "@/server/actions/archive";

// react-hook-form's Resolver type needs the *pre-coercion* shape (zod4's
// `z.coerce.number()` fields are typed `unknown` on input, `number` on
// output) so the form's generic uses `z.input<>` while the submit handler
// receives the coerced `ArchivedTrayEditInput` (`z.output<>`) shape.
type ArchivedTrayEditFormValues = z.input<typeof archivedTrayEditSchema>;

export interface SpeciesOption {
  id: string;
  name: string;
}

/**
 * Correction form for a single archived tray. Rendered inside a Dialog on
 * desktop and a Sheet on mobile (same body, different chrome) — see
 * `archive-view.tsx`. Covers the same core fields as an active tray plus
 * the archive-only fields (Pickup Date Actual, Outcome Notes, Archive
 * Season/Year).
 */
export function ArchiveEditForm({
  tray,
  speciesOptions,
  onSaved,
}: {
  tray: ArchivedTrayRow;
  speciesOptions: SpeciesOption[];
  onSaved: () => void;
}) {
  const form = useForm<ArchivedTrayEditFormValues>({
    resolver: zodResolver(archivedTrayEditSchema),
    defaultValues: {
      batchTrayId: tray.batchTrayId,
      speciesId: tray.speciesId,
      breedStrain: tray.breedStrain,
      eggSource: tray.eggSource,
      sourceNotes: tray.sourceNotes,
      eggAgeAtSetDays: tray.eggAgeAtSetDays,
      setDate: tray.setDate,
      eggsSet: tray.eggsSet,
      viableAtCandle: tray.viableAtCandle,
      intoLockdown: tray.intoLockdown,
      hatched: tray.hatched,
      deadInShell: tray.deadInShell,
      culledWeak: tray.culledWeak,
      incTempF: tray.incTempF,
      incHumidityPct: tray.incHumidityPct,
      lockdownHumidityPct: tray.lockdownHumidityPct,
      notes: tray.notes,
      pickupDateActual: tray.pickupDateActual,
      outcomeNotes: tray.outcomeNotes,
      archiveSeasonYear: tray.archiveSeasonYear,
    },
  });

  const [isPending, startTransition] = React.useTransition();

  function onSubmit(values: ArchivedTrayEditFormValues) {
    // The resolver has already validated `values` by the time RHF calls
    // this callback, so re-parsing here just recovers the coerced output
    // type (`ArchivedTrayEditInput`) for the server action.
    const parsed: ArchivedTrayEditInput = archivedTrayEditSchema.parse(values);
    startTransition(async () => {
      const result = await updateArchivedTray(tray.id, parsed);
      if (result.success) {
        toast.success("Archived tray updated");
        onSaved();
      } else {
        toast.error(result.error ?? "Failed to update tray");
      }
    });
  }

  const register = form.register;
  const errors = form.formState.errors;

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex flex-col gap-4 overflow-y-auto px-1"
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2 sm:col-span-1">
          <Label htmlFor="batchTrayId">Batch / Tray ID</Label>
          <Input id="batchTrayId" {...register("batchTrayId")} />
          {errors.batchTrayId ? (
            <p className="text-destructive mt-1 text-xs">{errors.batchTrayId.message}</p>
          ) : null}
        </div>

        <div className="col-span-2 sm:col-span-1">
          <Label htmlFor="speciesId">Species</Label>
          <Select
            value={form.watch("speciesId")}
            onValueChange={(value) => form.setValue("speciesId", value, { shouldDirty: true })}
          >
            <SelectTrigger id="speciesId" className="w-full">
              <SelectValue placeholder="Select species" />
            </SelectTrigger>
            <SelectContent>
              {speciesOptions.map((option) => (
                <SelectItem key={option.id} value={option.id}>
                  {option.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="col-span-2 sm:col-span-1">
          <Label htmlFor="breedStrain">Breed / Strain</Label>
          <Input id="breedStrain" {...register("breedStrain")} value={form.watch("breedStrain") ?? ""} onChange={(e) => form.setValue("breedStrain", e.target.value)} />
        </div>

        <div className="col-span-2 sm:col-span-1">
          <Label htmlFor="eggSource">Egg Source</Label>
          <Input id="eggSource" value={form.watch("eggSource") ?? ""} onChange={(e) => form.setValue("eggSource", e.target.value)} />
        </div>

        <div className="col-span-2">
          <Label htmlFor="sourceNotes">Source Notes</Label>
          <Input id="sourceNotes" value={form.watch("sourceNotes") ?? ""} onChange={(e) => form.setValue("sourceNotes", e.target.value)} />
        </div>

        <div>
          <Label htmlFor="eggAgeAtSetDays">Egg Age at Set (days)</Label>
          <Input
            id="eggAgeAtSetDays"
            type="number"
            {...register("eggAgeAtSetDays")}
          />
        </div>

        <div>
          <Label htmlFor="setDate">Set Date</Label>
          <Input id="setDate" type="date" {...register("setDate")} />
          {errors.setDate ? (
            <p className="text-destructive mt-1 text-xs">{errors.setDate.message}</p>
          ) : null}
        </div>

        <div>
          <Label htmlFor="eggsSet">Eggs Set</Label>
          <Input id="eggsSet" type="number" {...register("eggsSet")} />
        </div>
        <div>
          <Label htmlFor="viableAtCandle">Viable at Candle</Label>
          <Input id="viableAtCandle" type="number" {...register("viableAtCandle")} />
        </div>
        <div>
          <Label htmlFor="intoLockdown">Into Lockdown</Label>
          <Input id="intoLockdown" type="number" {...register("intoLockdown")} />
        </div>
        <div>
          <Label htmlFor="hatched">Hatched</Label>
          <Input id="hatched" type="number" {...register("hatched")} />
        </div>
        <div>
          <Label htmlFor="deadInShell">Dead in Shell</Label>
          <Input id="deadInShell" type="number" {...register("deadInShell")} />
        </div>
        <div>
          <Label htmlFor="culledWeak">Culled / Weak</Label>
          <Input id="culledWeak" type="number" {...register("culledWeak")} />
        </div>

        <div>
          <Label htmlFor="incTempF">Incubator Temp (F)</Label>
          <Input id="incTempF" value={form.watch("incTempF") ?? ""} onChange={(e) => form.setValue("incTempF", e.target.value)} />
        </div>
        <div>
          <Label htmlFor="incHumidityPct">Incubator Humidity %</Label>
          <Input id="incHumidityPct" type="number" {...register("incHumidityPct")} />
        </div>
        <div>
          <Label htmlFor="lockdownHumidityPct">Lockdown Humidity %</Label>
          <Input id="lockdownHumidityPct" type="number" {...register("lockdownHumidityPct")} />
        </div>

        <div className="col-span-2">
          <Label htmlFor="notes">Notes</Label>
          <Input id="notes" value={form.watch("notes") ?? ""} onChange={(e) => form.setValue("notes", e.target.value)} />
        </div>
      </div>

      <div className="border-t pt-3">
        <p className="mb-2 text-sm font-medium">Archive Details</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="pickupDateActual">Pickup Date (Actual)</Label>
            <Input
              id="pickupDateActual"
              type="date"
              value={form.watch("pickupDateActual") ?? ""}
              onChange={(e) => form.setValue("pickupDateActual", e.target.value || null)}
            />
          </div>
          <div>
            <Label htmlFor="archiveSeasonYear">Archive Season / Year</Label>
            <Input id="archiveSeasonYear" type="number" {...register("archiveSeasonYear")} />
          </div>
          <div className="col-span-2">
            <Label htmlFor="outcomeNotes">Outcome Notes</Label>
            <Input
              id="outcomeNotes"
              value={form.watch("outcomeNotes") ?? ""}
              onChange={(e) => form.setValue("outcomeNotes", e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="mt-2 flex justify-end gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
