"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { traySchema, type TrayInput, type TrayFormInput } from "@/lib/validation/tray.schema";
import { createTray } from "@/server/actions/trays";
import type { Farm, FarmEggSource, SpeciesRef } from "@/types";

interface NewTrayFormProps {
  farm: Farm;
  species: SpeciesRef[];
  eggSources: FarmEggSource[];
  batchTrayIds: string[];
  onSuccess: () => void;
  onCancel: () => void;
}

export function NewTrayForm({
  farm,
  species,
  eggSources,
  batchTrayIds,
  onSuccess,
  onCancel,
}: NewTrayFormProps) {
  const form = useForm<TrayFormInput, unknown, TrayInput>({
    resolver: zodResolver(traySchema),
    defaultValues: {
      batchTrayId: "",
      speciesId: species[0]?.id ?? "",
      breedStrain: "",
      eggSource: eggSources[0]?.label ?? "",
      sourceNotes: "",
      eggAgeAtSetDays: 0,
      setDate: new Date().toISOString().slice(0, 10),
      status: "active",
      eggsSet: 0,
      viableAtCandle: null,
      intoLockdown: null,
      hatched: null,
      deadInShell: null,
      culledWeak: null,
      incTempF: farm.incTempDefault,
      incHumidityPct: farm.incHumidityDefault,
      lockdownHumidityPct: farm.lockdownHumidityDefault,
      notes: "",
    },
  });

  async function onSubmit(values: TrayInput) {
    const result = await createTray(values);
    if (result.success) {
      toast.success("Tray created");
      onSuccess();
    } else {
      toast.error(result.error ?? "Failed to create tray");
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="batchTrayId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Batch / Tray ID</FormLabel>
                <FormControl>
                  <Input
                    list="batch-tray-id-options"
                    placeholder="2026-A1"
                    {...field}
                  />
                </FormControl>
                <datalist id="batch-tray-id-options">
                  {batchTrayIds.map((id) => (
                    <option key={id} value={id} />
                  ))}
                </datalist>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="speciesId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Species</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select species" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {species.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                        {s.farmId === null ? "" : " (Custom)"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="breedStrain"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Breed / Strain</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Rhode Island Red"
                    {...field}
                    value={field.value ?? ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="eggSource"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Egg Source</FormLabel>
                <FormControl>
                  <Input
                    list="egg-source-options"
                    placeholder="Own Flock"
                    {...field}
                    value={field.value ?? ""}
                  />
                </FormControl>
                <datalist id="egg-source-options">
                  {eggSources.map((s) => (
                    <option key={s.id} value={s.label} />
                  ))}
                </datalist>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="eggAgeAtSetDays"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Egg Age at Set (days)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    {...field}
                    value={(field.value as string | number | undefined) ?? ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="setDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Set Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="lockdown">Lockdown</SelectItem>
                    <SelectItem value="complete">Complete</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="sourceNotes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Source Notes</FormLabel>
              <FormControl>
                <Input {...field} value={field.value ?? ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div>
          <h3 className="mb-3 text-sm font-medium text-muted-foreground">
            Funnel Counts
          </h3>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <FormField
              control={form.control}
              name="eggsSet"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Eggs Set</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      value={(field.value as string | number | undefined) ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="viableAtCandle"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Viable at Candle</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      value={(field.value as string | number | undefined) ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="intoLockdown"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Into Lockdown</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      value={(field.value as string | number | undefined) ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="hatched"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hatched</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      value={(field.value as string | number | undefined) ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="deadInShell"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dead in Shell</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      value={(field.value as string | number | undefined) ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="culledWeak"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Culled / Weak</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      value={(field.value as string | number | undefined) ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-medium text-muted-foreground">
            Incubator Settings
          </h3>
          <div className="grid grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="incTempF"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Inc Temp °F</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="incHumidityPct"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Inc Humidity %</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      value={(field.value as string | number | undefined) ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lockdownHumidityPct"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Lockdown Humidity %</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      value={(field.value as string | number | undefined) ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea {...field} value={field.value ?? ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Creating…" : "Create Tray"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
