"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Plus, GripVertical, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  farmSettingsSchema,
  type FarmSettingsInput,
  type FarmSettingsFormInput,
} from "@/lib/validation/setup.schema";
import { saveFarmSettings, saveEggSources } from "@/server/actions/setup";
import type { Farm, FarmEggSource } from "@/types";

interface SetupFormProps {
  farm: Farm;
  eggSources: FarmEggSource[];
}

export function SetupForm({ farm, eggSources }: SetupFormProps) {
  const form = useForm<FarmSettingsFormInput, unknown, FarmSettingsInput>({
    resolver: zodResolver(farmSettingsSchema),
    defaultValues: {
      name: farm.name,
      seasonYear: farm.seasonYear,
      ownerContact: farm.ownerContact ?? "",
      notesTagline: farm.notesTagline ?? "",
      incTempDefault: farm.incTempDefault,
      incHumidityDefault: farm.incHumidityDefault,
      lockdownHumidityDefault: farm.lockdownHumidityDefault,
    },
  });

  const [savingFarm, setSavingFarm] = React.useState(false);

  async function onSubmit(values: FarmSettingsInput) {
    setSavingFarm(true);
    try {
      const result = await saveFarmSettings(values);
      if (result.success) {
        toast.success("Farm settings saved");
      } else {
        toast.error(result.error ?? "Failed to save farm settings");
      }
    } finally {
      setSavingFarm(false);
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Farm Info</CardTitle>
          <CardDescription>
            Basic identity for your farm and this season.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Farm Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Sunny Acres Poultry" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="seasonYear"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Season / Year</FormLabel>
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
                name="ownerContact"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Owner / Contact</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Jane Doe · (555) 555-0100"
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
                name="notesTagline"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes / Tagline</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Small-batch heritage breeds since 2019."
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="pt-2">
                <h3 className="mb-3 text-sm font-medium text-muted-foreground">
                  Incubator Defaults
                </h3>
                <div className="grid gap-4 sm:grid-cols-3">
                  <FormField
                    control={form.control}
                    name="incTempDefault"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Inc Temp °F</FormLabel>
                        <FormControl>
                          <Input placeholder="99.5" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="incHumidityDefault"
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
                    name="lockdownHumidityDefault"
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

              <Button type="submit" disabled={savingFarm}>
                {savingFarm ? "Saving…" : "Save Farm Settings"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <EggSourceEditor initialEggSources={eggSources} />
    </div>
  );
}

function EggSourceEditor({
  initialEggSources,
}: {
  initialEggSources: FarmEggSource[];
}) {
  const [labels, setLabels] = React.useState<string[]>(
    initialEggSources.map((s) => s.label)
  );
  const [newLabel, setNewLabel] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  function addLabel() {
    const trimmed = newLabel.trim();
    if (!trimmed) return;
    setLabels((prev) => [...prev, trimmed]);
    setNewLabel("");
  }

  function removeLabel(index: number) {
    setLabels((prev) => prev.filter((_, i) => i !== index));
  }

  function moveLabel(index: number, direction: -1 | 1) {
    setLabels((prev) => {
      const next = [...prev];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function handleSave() {
    setSaving(true);
    try {
      const result = await saveEggSources({ eggSources: labels });
      if (result.success) {
        toast.success("Egg sources saved");
      } else {
        toast.error(result.error ?? "Failed to save egg sources");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Egg Sources</CardTitle>
        <CardDescription>
          Where your hatching eggs come from. Used as the picklist on the
          Active Trays screen — add, remove, or reorder as needed.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-2">
          {labels.map((label, index) => (
            <li
              key={`${label}-${index}`}
              className="flex items-center gap-2 rounded-md border px-2 py-1.5"
            >
              <GripVertical className="size-4 shrink-0 text-muted-foreground" />
              <span className="flex-1 truncate text-sm">{label}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-7"
                disabled={index === 0}
                onClick={() => moveLabel(index, -1)}
                aria-label={`Move ${label} up`}
              >
                ↑
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-7"
                disabled={index === labels.length - 1}
                onClick={() => moveLabel(index, 1)}
                aria-label={`Move ${label} down`}
              >
                ↓
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-7 text-destructive"
                onClick={() => removeLabel(index)}
                aria-label={`Remove ${label}`}
              >
                <X className="size-4" />
              </Button>
            </li>
          ))}
          {labels.length === 0 && (
            <li className="text-sm text-muted-foreground">
              No egg sources yet — add one below.
            </li>
          )}
        </ul>

        <div className="flex gap-2">
          <Input
            placeholder="New egg source (e.g. Neighbor's Flock)"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addLabel();
              }
            }}
          />
          <Button type="button" variant="outline" onClick={addLabel}>
            <Plus className="size-4" />
            Add
          </Button>
        </div>

        <Button type="button" onClick={handleSave} disabled={saving}>
          {saving ? "Saving…" : "Save Egg Sources"}
        </Button>
      </CardContent>
    </Card>
  );
}
