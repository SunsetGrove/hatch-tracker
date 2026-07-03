"use client";

import * as React from "react";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateTrayField } from "@/server/actions/trays";
import type { TrayFieldPatchInput } from "@/lib/validation/tray.schema";

/** "viableAtCandle" -> "Viable At Candle" for accessible labels/announcements. */
function humanizeField(field: string): string {
  const spaced = field.replace(/([A-Z])/g, " $1");
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

interface EditableNumberCellProps {
  trayId: string;
  field: TrayFieldPatchInput["field"];
  value: number | null;
  onOptimisticUpdate: (next: number | null) => void;
}

/**
 * Click/tab-to-edit numeric cell for the desktop table's funnel-count
 * columns. Renders as plain text until focused, saves on blur via a
 * server action, with optimistic local UI update (parent state updates
 * immediately; reverts + toasts on server rejection).
 */
export function EditableNumberCell({
  trayId,
  field,
  value,
  onOptimisticUpdate,
}: EditableNumberCellProps) {
  const [editing, setEditing] = React.useState(false);
  // `draft` only exists while editing — seeded from `value` at the moment
  // editing starts (see `startEditing`), so there is no need to keep it in
  // sync with `value` via an effect while the cell is in read mode.
  const [draft, setDraft] = React.useState("");

  function startEditing() {
    setDraft(value?.toString() ?? "");
    setEditing(true);
  }

  async function commit() {
    setEditing(false);
    const trimmed = draft.trim();
    const nextValue = trimmed === "" ? null : Number(trimmed);

    if (nextValue === value) return;
    if (nextValue !== null && Number.isNaN(nextValue)) {
      toast.error("Enter a valid number");
      return;
    }

    const previous = value;
    onOptimisticUpdate(nextValue);

    const result = await updateTrayField(trayId, { field, value: nextValue });
    if (!result.success) {
      onOptimisticUpdate(previous);
      toast.error(result.error ?? "Failed to save");
    }
  }

  if (!editing) {
    return (
      <button
        type="button"
        className="min-h-6 w-full rounded px-1 text-left hover:bg-accent focus-visible:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
        onClick={startEditing}
        aria-label={`Edit ${humanizeField(field)}, currently ${value ?? "empty"}`}
      >
        {value ?? "-"}
      </button>
    );
  }

  return (
    <Input
      autoFocus
      type="number"
      aria-label={humanizeField(field)}
      className="h-7 w-20 px-1 py-0"
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          (e.target as HTMLInputElement).blur();
        }
        if (e.key === "Escape") {
          setEditing(false);
        }
      }}
    />
  );
}

interface EditableDateCellProps {
  trayId: string;
  value: string;
  onOptimisticUpdate: (next: string) => void;
}

export function EditableDateCell({
  trayId,
  value,
  onOptimisticUpdate,
}: EditableDateCellProps) {
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState("");

  function startEditing() {
    setDraft(value);
    setEditing(true);
  }

  async function commit() {
    setEditing(false);
    if (draft === value || !draft) {
      return;
    }

    const previous = value;
    onOptimisticUpdate(draft);

    const result = await updateTrayField(trayId, { field: "setDate", value: draft });
    if (!result.success) {
      onOptimisticUpdate(previous);
      toast.error(result.error ?? "Failed to save");
    }
  }

  if (!editing) {
    return (
      <button
        type="button"
        className="min-h-6 w-full rounded px-1 text-left hover:bg-accent focus-visible:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
        onClick={startEditing}
        aria-label={`Edit set date, currently ${value}`}
      >
        {value}
      </button>
    );
  }

  return (
    <Input
      autoFocus
      type="date"
      aria-label="Set date"
      className="h-7 w-36 px-1 py-0"
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
    />
  );
}

interface EditableStatusCellProps {
  trayId: string;
  value: "active" | "lockdown" | "complete";
  onOptimisticUpdate: (next: "active" | "lockdown" | "complete") => void;
}

export function EditableStatusCell({
  trayId,
  value,
  onOptimisticUpdate,
}: EditableStatusCellProps) {
  async function handleChange(next: string) {
    const typedNext = next as "active" | "lockdown" | "complete";
    const previous = value;
    onOptimisticUpdate(typedNext);

    const result = await updateTrayField(trayId, { field: "status", value: typedNext });
    if (!result.success) {
      onOptimisticUpdate(previous);
      toast.error(result.error ?? "Failed to save");
    }
  }

  return (
    <Select value={value} onValueChange={handleChange}>
      <SelectTrigger size="sm" className="h-7 w-28" aria-label="Status">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="active">Active</SelectItem>
        <SelectItem value="lockdown">Lockdown</SelectItem>
        <SelectItem value="complete">Complete</SelectItem>
      </SelectContent>
    </Select>
  );
}
