"use client";

import * as React from "react";
import { useForm, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  speciesSchema,
  type SpeciesInput,
  type SpeciesFormInput,
} from "@/lib/validation/species.schema";
import {
  createCustomSpecies,
  updateCustomSpecies,
} from "@/server/actions/species";
import { useIsDesktop } from "@/hooks/use-is-desktop";
import type { SpeciesRef } from "@/types";

interface SpeciesFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** When set, edits this existing farm-owned row. Omit to create new. */
  editing?: SpeciesRef | null;
}

const emptyDefaults: SpeciesInput = {
  name: "",
  hatchDays: 21,
  candleDay: 10,
  lockdownDay: 18,
  pickupDay: 22,
  forcedAirTempF: "",
  stillAirTempF: "",
  incHumidityPct: "",
  lockdownHumidityPct: "",
  notes: "",
};

function SpeciesFormFields({
  form,
}: {
  form: UseFormReturn<SpeciesFormInput, unknown, SpeciesInput>;
}) {
  return (
    <>
      <FormField
        control={form.control}
        name="name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Name</FormLabel>
            <FormControl>
              <Input placeholder="Silkie Bantam" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <FormField
          control={form.control}
          name="hatchDays"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Hatch Day</FormLabel>
              <FormControl>
                <Input type="number" {...field} value={(field.value as string | number | undefined) ?? ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="candleDay"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Candle Day</FormLabel>
              <FormControl>
                <Input type="number" {...field} value={(field.value as string | number | undefined) ?? ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="lockdownDay"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Lockdown Day</FormLabel>
              <FormControl>
                <Input type="number" {...field} value={(field.value as string | number | undefined) ?? ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="pickupDay"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Pickup Day</FormLabel>
              <FormControl>
                <Input type="number" {...field} value={(field.value as string | number | undefined) ?? ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="forcedAirTempF"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Forced-Air Temp</FormLabel>
              <FormControl>
                <Input
                  placeholder="99.5°F"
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
          name="stillAirTempF"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Still-Air Temp</FormLabel>
              <FormControl>
                <Input
                  placeholder="101–102°F"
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
          name="incHumidityPct"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Inc Humidity</FormLabel>
              <FormControl>
                <Input
                  placeholder="45–55%"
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
          name="lockdownHumidityPct"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Lockdown Humidity</FormLabel>
              <FormControl>
                <Input
                  placeholder="65–75%"
                  {...field}
                  value={field.value ?? ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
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
    </>
  );
}

export function SpeciesFormDialog({
  open,
  onOpenChange,
  editing,
}: SpeciesFormDialogProps) {
  const form = useForm<SpeciesFormInput, unknown, SpeciesInput>({
    resolver: zodResolver(speciesSchema),
    defaultValues: emptyDefaults,
  });

  React.useEffect(() => {
    if (open) {
      form.reset(
        editing
          ? {
              name: editing.name,
              hatchDays: editing.hatchDays,
              candleDay: editing.candleDay,
              lockdownDay: editing.lockdownDay,
              pickupDay: editing.pickupDay,
              forcedAirTempF: editing.forcedAirTempF ?? "",
              stillAirTempF: editing.stillAirTempF ?? "",
              incHumidityPct: editing.incHumidityPct ?? "",
              lockdownHumidityPct: editing.lockdownHumidityPct ?? "",
              notes: editing.notes ?? "",
            }
          : emptyDefaults
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing]);

  async function onSubmit(values: SpeciesInput) {
    const result = editing
      ? await updateCustomSpecies(editing.id, values)
      : await createCustomSpecies(values);

    if (result.success) {
      toast.success(editing ? "Species updated" : "Species added");
      onOpenChange(false);
    } else {
      toast.error(result.error ?? "Failed to save species");
    }
  }

  const title = editing ? "Edit Species" : "Add Custom Species";
  const description = editing
    ? "Update this farm-specific species reference row."
    : "Add a species reference row scoped to your farm only.";
  const isDesktop = useIsDesktop();

  const formBody = (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <SpeciesFormFields form={form} />
        {isDesktop ? (
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        ) : (
          <SheetFooter className="flex-row justify-end gap-2 px-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Saving…" : "Save"}
            </Button>
          </SheetFooter>
        )}
      </form>
    </Form>
  );

  // Only one of Dialog/Sheet is ever mounted+open at a time — see
  // useIsDesktop's docs for why mounting both simultaneously breaks
  // screen-reader access to whichever one is visible.
  return isDesktop ? (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {formBody}
      </DialogContent>
    </Dialog>
  ) : (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[95vh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>
        <div className="px-4 pb-4">{formBody}</div>
      </SheetContent>
    </Sheet>
  );
}
