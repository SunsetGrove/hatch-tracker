"use client";

import * as React from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { NewTrayForm } from "@/components/trays/new-tray-form";
import type { Farm, FarmEggSource, SpeciesRef } from "@/types";

interface NewTrayTriggerProps {
  farm: Farm;
  species: SpeciesRef[];
  eggSources: FarmEggSource[];
  batchTrayIds: string[];
}

/**
 * "New Tray" form: modal (Dialog) on desktop, full-screen (Sheet) on
 * mobile. Both wrap the same NewTrayForm — one query, two chrome shells.
 */
export function NewTrayTrigger({
  farm,
  species,
  eggSources,
  batchTrayIds,
}: NewTrayTriggerProps) {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [sheetOpen, setSheetOpen] = React.useState(false);

  return (
    <>
      <Button onClick={() => setSheetOpen(true)} className="lg:hidden">
        <Plus className="size-4" />
        New Tray
      </Button>
      <Button
        onClick={() => setDialogOpen(true)}
        className="hidden lg:inline-flex"
      >
        <Plus className="size-4" />
        New Tray
      </Button>

      {/* Desktop: Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>New Tray</DialogTitle>
            <DialogDescription>
              Pre-filled with your farm&apos;s incubator defaults. Dates and
              rates compute automatically from the Set Date and Species.
            </DialogDescription>
          </DialogHeader>
          {dialogOpen && (
            <NewTrayForm
              farm={farm}
              species={species}
              eggSources={eggSources}
              batchTrayIds={batchTrayIds}
              onSuccess={() => setDialogOpen(false)}
              onCancel={() => setDialogOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Mobile: full-screen Sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="bottom" className="h-[95vh] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>New Tray</SheetTitle>
            <SheetDescription>
              Pre-filled with your farm&apos;s incubator defaults.
            </SheetDescription>
          </SheetHeader>
          <div className="px-4 pb-4">
            {sheetOpen && (
              <NewTrayForm
                farm={farm}
                species={species}
                eggSources={eggSources}
                batchTrayIds={batchTrayIds}
                onSuccess={() => setSheetOpen(false)}
                onCancel={() => setSheetOpen(false)}
              />
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
