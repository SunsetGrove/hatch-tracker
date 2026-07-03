"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { searchTraysForSale } from "@/server/actions/sales";

export interface TrayComboboxValue {
  /** Set when a real tray is linked. */
  trayId: string | null;
  /** Free-text fallback label, used when trayId is null. */
  label: string | null;
}

interface TrayComboboxProps {
  value: TrayComboboxValue;
  onChange: (value: TrayComboboxValue) => void;
  /** Display label for the currently linked tray, if any (e.g. from server data on edit). */
  initialLinkedLabel?: string | null;
  disabled?: boolean;
  /** Forwarded by FormControl (via Radix Slot) so the FormLabel's
   * `htmlFor` actually resolves to this trigger — without accepting and
   * applying these, the label has nothing to point at. */
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean | "true" | "false";
}

/**
 * Searches this farm's trays (active + archived) by partial Batch/Tray ID
 * match as the user types, debounced. Selecting a result links
 * fromHatchTrayId; typing free text with no selection falls back to
 * fromHatchLabel.
 */
function TrayCombobox({
  value,
  onChange,
  initialLinkedLabel,
  disabled,
  id,
  "aria-describedby": ariaDescribedby,
  "aria-invalid": ariaInvalid,
}: TrayComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [results, setResults] = React.useState<
    Array<{ id: string; batchTrayId: string; state: string }>
  >([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const timeout = setTimeout(() => {
      if (cancelled) return;
      setLoading(true);
      searchTraysForSale(search)
        .then((rows) => {
          if (!cancelled) setResults(rows);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [search, open]);

  const displayLabel = value.trayId
    ? (initialLinkedLabel ??
        results.find((r) => r.id === value.trayId)?.batchTrayId ??
        "Linked tray")
    : value.label;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          id={id}
          aria-expanded={open}
          aria-describedby={ariaDescribedby}
          aria-invalid={ariaInvalid}
          disabled={disabled}
          className="w-full justify-between font-normal"
        >
          <span
            className={cn(
              "truncate",
              !displayLabel && "text-muted-foreground"
            )}
          >
            {displayLabel || "Search or type a tray/batch ID..."}
          </span>
          <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) p-0">
        <Command shouldFilter={false}>
          <CommandInput
            aria-label="Search Batch/Tray ID"
            placeholder="Search Batch/Tray ID..."
            value={search}
            onValueChange={setSearch}
          />
          <CommandList>
            {loading && (
              <div className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" /> Searching...
              </div>
            )}
            {!loading && (
              <CommandEmpty>
                {search ? (
                  <button
                    type="button"
                    className="w-full px-2 py-1.5 text-left text-sm hover:bg-accent"
                    onClick={() => {
                      onChange({ trayId: null, label: search });
                      setOpen(false);
                    }}
                  >
                    Use free text &ldquo;{search}&rdquo;
                  </button>
                ) : (
                  "No trays found. Type to enter free text."
                )}
              </CommandEmpty>
            )}
            {!loading && results.length > 0 && (
              <CommandGroup heading="Trays">
                {results.map((tray) => (
                  <CommandItem
                    key={tray.id}
                    value={tray.id}
                    onSelect={() => {
                      onChange({ trayId: tray.id, label: null });
                      setOpen(false);
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 size-4",
                        value.trayId === tray.id ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {tray.batchTrayId}
                    <span className="ml-auto text-xs text-muted-foreground">
                      {tray.state}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export { TrayCombobox };
