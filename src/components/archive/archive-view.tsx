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
import type { ArchivedTrayRow } from "@/server/actions/archive";

export function ArchiveView({
  rows,
  speciesDays,
  speciesOptions,
}: {
  rows: ArchivedTrayRow[];
  speciesDays: SpeciesDaysLookup;
  speciesOptions: SpeciesOption[];
}) {
  const router = useRouter();
  const [selected, setSelected] = React.useState<ArchivedTrayRow | null>(null);

  function handleClose() {
    setSelected(null);
  }

  function handleSaved() {
    setSelected(null);
    router.refresh();
  }

  return (
    <>
      <ArchiveTable rows={rows} speciesDays={speciesDays} onRowClick={setSelected} />
      <ArchiveCardList rows={rows} speciesDays={speciesDays} onCardClick={setSelected} />

      {/* Desktop: Dialog */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && handleClose()}>
        <DialogContent className="hidden max-h-[90vh] max-w-2xl overflow-y-auto lg:flex lg:flex-col">
          <DialogHeader>
            <DialogTitle>Edit Archived Tray</DialogTitle>
            <DialogDescription>
              Correct any field on this completed batch — funnel counts, notes, or archive
              details.
            </DialogDescription>
          </DialogHeader>
          {selected ? (
            <ArchiveEditForm
              tray={selected}
              speciesOptions={speciesOptions}
              onSaved={handleSaved}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Mobile: Sheet */}
      <Sheet open={!!selected} onOpenChange={(open) => !open && handleClose()}>
        <SheetContent side="bottom" className="max-h-[90vh] lg:hidden">
          <SheetHeader>
            <SheetTitle>Edit Archived Tray</SheetTitle>
            <SheetDescription>
              Correct any field on this completed batch.
            </SheetDescription>
          </SheetHeader>
          {selected ? (
            <div className="overflow-y-auto px-4 pb-4">
              <ArchiveEditForm
                tray={selected}
                speciesOptions={speciesOptions}
                onSaved={handleSaved}
              />
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </>
  );
}
