"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  archiveTraySchema,
  type ArchiveTrayInput,
  type ArchiveTrayFormInput,
} from "@/lib/validation/tray.schema";
import { archiveTray } from "@/server/actions/trays";
import type { Tray } from "@/types";

interface ArchiveTrayDialogProps {
  tray: Tray | null;
  currentSeasonYear: number;
  /** Called when the dialog closes. `archived` distinguishes a successful
   * archive submit from a plain cancel/dismiss so the caller only removes
   * the tray from its local list on an actual archive. */
  onClose: (archived: boolean) => void;
}

export function ArchiveTrayDialog({
  tray,
  currentSeasonYear,
  onClose,
}: ArchiveTrayDialogProps) {
  const form = useForm<ArchiveTrayFormInput, unknown, ArchiveTrayInput>({
    resolver: zodResolver(archiveTraySchema),
    defaultValues: {
      pickupDateActual: new Date().toISOString().slice(0, 10),
      outcomeNotes: "",
      archiveSeasonYear: currentSeasonYear,
    },
  });

  React.useEffect(() => {
    if (tray) {
      form.reset({
        pickupDateActual: new Date().toISOString().slice(0, 10),
        outcomeNotes: "",
        archiveSeasonYear: currentSeasonYear,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tray]);

  async function onSubmit(values: ArchiveTrayInput) {
    if (!tray) return;
    const result = await archiveTray(tray.id, values);
    if (result.success) {
      toast.success(`"${tray.batchTrayId}" moved to Archive`);
      onClose(true);
    } else {
      toast.error(result.error ?? "Failed to archive tray");
    }
  }

  return (
    <Dialog
      open={tray !== null}
      onOpenChange={(open) => {
        if (!open) onClose(false);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Move to Archive</DialogTitle>
          <DialogDescription>
            {tray
              ? `Archive "${tray.batchTrayId}"? It will disappear from Active Trays.`
              : ""}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="pickupDateActual"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pickup Date (Actual)</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="outcomeNotes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Outcome Notes</FormLabel>
                  <FormControl>
                    <Textarea {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="archiveSeasonYear"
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
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onClose(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "Archiving…" : "Move to Archive"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
