"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { ArchiveTable, type SpeciesDaysLookup } from "@/components/archive/archive-table";
import { ArchiveCardList } from "@/components/archive/archive-card-list";
import { ArchiveEditForm, type SpeciesOption } from "@/components/archive/archive-edit-form";
import { useIsDesktop } from "@/hooks/use-is-desktop";
import type { ArchivedTrayRow } from "@/server/actions/archive";

export function ArchiveView({
  rows,
  speciesDays,
  speciesOptions,
  hasActiveFilters,
}: {
  rows: ArchivedTrayRow[];
  speciesDays: SpeciesDaysLookup;
  speciesOptions: SpeciesOption[];
  hasActiveFilters: boolean;
}) {
  const router = useRouter();
  const [selected, setSelected] = React.useState<ArchivedTrayRow | null>(null);
  const isDesktop = useIsDesktop();

  function handleClose() {
    setSelected(null);
  }

  function handleSaved() {
    setSelected(null);
    router.refresh();
  }

  const form = selected ? (
    <ArchiveEditForm
      tray={selected}
      speciesOptions={speciesOptions}
      onSaved={handleSaved}
    />
  ) : null;

  return (
    <>
      <ArchiveTable
        rows={rows}
        speciesDays={speciesDays}
        onRowClick={setSelected}
        hasActiveFilters={hasActiveFilters}
      />
      <ArchiveCardList
        rows={rows}
        speciesDays={speciesDays}
        onCardClick={setSelected}
        hasActiveFilters={hasActiveFilters}
      />

      {/* Only one of Dialog/Sheet is ever mounted+open at a time — see
          useIsDesktop's docs for why mounting both simultaneously breaks
          screen-reader access to whichever one is visible. */}
      {isDesktop ? (
        <Dialog open={!!selected} onOpenChange={(open) => !open && handleClose()}>
          <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Archived Tray</DialogTitle>
              <DialogDescription>
                Correct any field on this completed batch — funnel counts, notes, or archive
                details.
              </DialogDescription>
            </DialogHeader>
            {form}
          </DialogContent>
        </Dialog>
      ) : (
        <Sheet open={!!selected} onOpenChange={(open) => !open && handleClose()}>
          <SheetContent side="bottom" className="max-h-[90vh]">
            <SheetHeader>
              <SheetTitle>Edit Archived Tray</SheetTitle>
              <SheetDescription>
                Correct any field on this completed batch.
              </SheetDescription>
            </SheetHeader>
            {selected ? <div className="overflow-y-auto px-4 pb-4">{form}</div> : null}
          </SheetContent>
        </Sheet>
      )}
    </>
  );
}
