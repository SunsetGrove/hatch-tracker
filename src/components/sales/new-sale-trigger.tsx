"use client";

import * as React from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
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
import { SaleForm, type SaleFormSpeciesOption } from "@/components/sales/sale-form";
import { createSale } from "@/server/actions/sales";
import type { SaleInput } from "@/lib/validation/sales.schema";

interface NewSaleTriggerProps {
  species: SaleFormSpeciesOption[];
}

const DESKTOP_QUERY = "(min-width: 1024px)";

function subscribeToDesktopQuery(callback: () => void) {
  const mql = window.matchMedia(DESKTOP_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getIsDesktopSnapshot() {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

/** Tracks the `lg:` breakpoint (1024px) so we render exactly one of
 * Dialog/Sheet at a time instead of mounting both simultaneously. Uses
 * useSyncExternalStore (not a state-setting effect) since matchMedia is an
 * external browser API being subscribed to, not something to synchronize
 * via useEffect. */
function useIsDesktop() {
  return React.useSyncExternalStore(
    subscribeToDesktopQuery,
    getIsDesktopSnapshot,
    () => false
  );
}

/**
 * "New Sale" entry point: a Dialog on desktop (lg:), a Sheet on mobile.
 * Both render the same SaleForm; only the surrounding chrome differs per
 * viewport.
 */
function NewSaleTrigger({ species }: NewSaleTriggerProps) {
  const [open, setOpen] = React.useState(false);
  const isDesktop = useIsDesktop();

  async function handleSubmit(values: SaleInput) {
    await createSale(values);
    setOpen(false);
  }

  const form = (
    <SaleForm
      species={species}
      onCancel={() => setOpen(false)}
      onSubmit={handleSubmit}
      submitLabel="Create Sale"
    />
  );

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus /> New Sale
      </Button>

      {isDesktop ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
            <DialogHeader>
              <DialogTitle>New Sale</DialogTitle>
              <DialogDescription>
                Log a new sale. Total, balance, and paid status compute
                automatically as you type.
              </DialogDescription>
            </DialogHeader>
            {form}
          </DialogContent>
        </Dialog>
      ) : (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent side="bottom" className="max-h-[90vh] overflow-y-auto">
            <SheetHeader>
              <SheetTitle>New Sale</SheetTitle>
              <SheetDescription>
                Log a new sale. Total, balance, and paid status compute
                automatically as you type.
              </SheetDescription>
            </SheetHeader>
            <div className="px-4 pb-4">{form}</div>
          </SheetContent>
        </Sheet>
      )}
    </>
  );
}

export { NewSaleTrigger };
