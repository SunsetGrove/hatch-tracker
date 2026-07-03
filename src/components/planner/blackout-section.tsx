"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import { format, parseISO } from "date-fns";

import { adjustedRange } from "@/lib/calc/planner-calc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export interface BlackoutDraft {
  name: string;
  startDate: string;
  endDate: string;
  bufferDays: number;
}

export interface BlackoutRow extends BlackoutDraft {
  id: string;
  /** true for a not-yet-saved client-only row */
  isNew?: boolean;
}

function formatDisplay(dateStr: string): string {
  try {
    return format(parseISO(dateStr), "MMM d, yyyy");
  } catch {
    return dateStr;
  }
}

const emptyDraft: BlackoutDraft = {
  name: "",
  startDate: "",
  endDate: "",
  bufferDays: 0,
};

interface BlackoutSectionProps {
  blackouts: BlackoutRow[];
  onCreate: (draft: BlackoutDraft) => Promise<void>;
  onUpdate: (id: string, draft: BlackoutDraft) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function BlackoutSection({
  blackouts,
  onCreate,
  onUpdate,
  onDelete,
}: BlackoutSectionProps) {
  const [adding, setAdding] = React.useState(false);
  const [draft, setDraft] = React.useState<BlackoutDraft>(emptyDraft);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editDraft, setEditDraft] = React.useState<BlackoutDraft>(emptyDraft);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  function startEdit(row: BlackoutRow) {
    setEditingId(row.id);
    setEditDraft({
      name: row.name,
      startDate: row.startDate,
      endDate: row.endDate,
      bufferDays: row.bufferDays,
    });
    setError(null);
  }

  async function submitNew() {
    if (!draft.name || !draft.startDate || !draft.endDate) {
      setError("Name, start date, and end date are required.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      await onCreate(draft);
      setDraft(emptyDraft);
      setAdding(false);
    } finally {
      setPending(false);
    }
  }

  async function submitEdit(id: string) {
    if (!editDraft.name || !editDraft.startDate || !editDraft.endDate) {
      setError("Name, start date, and end date are required.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      await onUpdate(id, editDraft);
      setEditingId(null);
    } finally {
      setPending(false);
    }
  }

  async function submitDelete(id: string) {
    setPending(true);
    try {
      await onDelete(id);
    } finally {
      setPending(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Blackout / Travel Windows</CardTitle>
        {!adding && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setAdding(true);
              setDraft(emptyDraft);
              setError(null);
            }}
          >
            <Plus className="size-4" /> Add Blackout
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {error && <p className="text-destructive text-sm">{error}</p>}

        {/* Desktop: compact editable table */}
        <div className="hidden lg:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Start</TableHead>
                <TableHead>End</TableHead>
                <TableHead>Buffer (days)</TableHead>
                <TableHead>Adjusted Start</TableHead>
                <TableHead>Adjusted End</TableHead>
                <TableHead className="w-24" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {blackouts.length === 0 && !adding && (
                <TableRow>
                  <TableCell colSpan={7} className="text-muted-foreground text-center">
                    No blackout windows yet.
                  </TableCell>
                </TableRow>
              )}
              {blackouts.map((row) => {
                const isEditing = editingId === row.id;
                const source = isEditing ? editDraft : row;
                const { adjustedStart, adjustedEnd } =
                  source.startDate && source.endDate
                    ? adjustedRange({
                        startDate: source.startDate,
                        endDate: source.endDate,
                        bufferDays: source.bufferDays,
                      })
                    : { adjustedStart: "", adjustedEnd: "" };

                if (isEditing) {
                  return (
                    <TableRow key={row.id}>
                      <TableCell>
                        <Input
                          aria-label="Blackout name"
                          value={editDraft.name}
                          onChange={(e) =>
                            setEditDraft((d) => ({ ...d, name: e.target.value }))
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="date"
                          aria-label="Blackout start date"
                          value={editDraft.startDate}
                          onChange={(e) =>
                            setEditDraft((d) => ({
                              ...d,
                              startDate: e.target.value,
                            }))
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="date"
                          aria-label="Blackout end date"
                          value={editDraft.endDate}
                          onChange={(e) =>
                            setEditDraft((d) => ({ ...d, endDate: e.target.value }))
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min={0}
                          className="w-20"
                          aria-label="Buffer days"
                          value={editDraft.bufferDays}
                          onChange={(e) =>
                            setEditDraft((d) => ({
                              ...d,
                              bufferDays: Number(e.target.value) || 0,
                            }))
                          }
                        />
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {adjustedStart && formatDisplay(adjustedStart)}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {adjustedEnd && formatDisplay(adjustedEnd)}
                      </TableCell>
                      <TableCell className="flex gap-1">
                        <Button
                          size="sm"
                          disabled={pending}
                          onClick={() => submitEdit(row.id)}
                        >
                          Save
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={pending}
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                }

                return (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.name}</TableCell>
                    <TableCell>{formatDisplay(row.startDate)}</TableCell>
                    <TableCell>{formatDisplay(row.endDate)}</TableCell>
                    <TableCell>{row.bufferDays}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDisplay(adjustedStart)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDisplay(adjustedEnd)}
                    </TableCell>
                    <TableCell className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={pending}
                        onClick={() => startEdit(row)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={pending}
                        onClick={() => submitDelete(row.id)}
                        aria-label={`Delete blackout ${row.name}`}
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
              {adding && (
                <TableRow>
                  <TableCell>
                    <Input
                      autoFocus
                      placeholder="Name"
                      aria-label="Blackout name"
                      value={draft.name}
                      onChange={(e) =>
                        setDraft((d) => ({ ...d, name: e.target.value }))
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="date"
                      aria-label="Blackout start date"
                      value={draft.startDate}
                      onChange={(e) =>
                        setDraft((d) => ({ ...d, startDate: e.target.value }))
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="date"
                      aria-label="Blackout end date"
                      value={draft.endDate}
                      onChange={(e) =>
                        setDraft((d) => ({ ...d, endDate: e.target.value }))
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      min={0}
                      className="w-20"
                      aria-label="Buffer days"
                      value={draft.bufferDays}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          bufferDays: Number(e.target.value) || 0,
                        }))
                      }
                    />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {draft.startDate &&
                      draft.endDate &&
                      formatDisplay(
                        adjustedRange({
                          startDate: draft.startDate,
                          endDate: draft.endDate,
                          bufferDays: draft.bufferDays,
                        }).adjustedStart
                      )}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {draft.startDate &&
                      draft.endDate &&
                      formatDisplay(
                        adjustedRange({
                          startDate: draft.startDate,
                          endDate: draft.endDate,
                          bufferDays: draft.bufferDays,
                        }).adjustedEnd
                      )}
                  </TableCell>
                  <TableCell className="flex gap-1">
                    <Button size="sm" disabled={pending} onClick={submitNew}>
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={pending}
                      onClick={() => setAdding(false)}
                    >
                      Cancel
                    </Button>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Mobile: card list with inline edit */}
        <div className="space-y-3 lg:hidden">
          {blackouts.length === 0 && !adding && (
            <p className="text-muted-foreground text-sm">
              No blackout windows yet.
            </p>
          )}
          {blackouts.map((row) => {
            const isEditing = editingId === row.id;
            if (isEditing) {
              const { adjustedStart, adjustedEnd } =
                editDraft.startDate && editDraft.endDate
                  ? adjustedRange({
                      startDate: editDraft.startDate,
                      endDate: editDraft.endDate,
                      bufferDays: editDraft.bufferDays,
                    })
                  : { adjustedStart: "", adjustedEnd: "" };
              return (
                <div key={row.id} className="rounded-lg border p-3 space-y-2">
                  <div className="space-y-1">
                    <Label htmlFor={`blackout-name-${row.id}`}>Name</Label>
                    <Input
                      id={`blackout-name-${row.id}`}
                      value={editDraft.name}
                      onChange={(e) =>
                        setEditDraft((d) => ({ ...d, name: e.target.value }))
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label htmlFor={`blackout-start-${row.id}`}>Start</Label>
                      <Input
                        id={`blackout-start-${row.id}`}
                        type="date"
                        value={editDraft.startDate}
                        onChange={(e) =>
                          setEditDraft((d) => ({
                            ...d,
                            startDate: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor={`blackout-end-${row.id}`}>End</Label>
                      <Input
                        id={`blackout-end-${row.id}`}
                        type="date"
                        value={editDraft.endDate}
                        onChange={(e) =>
                          setEditDraft((d) => ({ ...d, endDate: e.target.value }))
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor={`blackout-buffer-${row.id}`}>Buffer days</Label>
                    <Input
                      id={`blackout-buffer-${row.id}`}
                      type="number"
                      min={0}
                      value={editDraft.bufferDays}
                      onChange={(e) =>
                        setEditDraft((d) => ({
                          ...d,
                          bufferDays: Number(e.target.value) || 0,
                        }))
                      }
                    />
                  </div>
                  {adjustedStart && (
                    <p className="text-muted-foreground text-xs">
                      Adjusted: {formatDisplay(adjustedStart)} –{" "}
                      {formatDisplay(adjustedEnd)}
                    </p>
                  )}
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      disabled={pending}
                      onClick={() => submitEdit(row.id)}
                    >
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={pending}
                      onClick={() => setEditingId(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              );
            }

            const { adjustedStart, adjustedEnd } = adjustedRange({
              startDate: row.startDate,
              endDate: row.endDate,
              bufferDays: row.bufferDays,
            });

            return (
              <div key={row.id} className="rounded-lg border p-3 space-y-1">
                <div className="flex items-start justify-between">
                  <span className="font-medium">{row.name}</span>
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 px-2"
                      disabled={pending}
                      onClick={() => startEdit(row)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 px-2"
                      disabled={pending}
                      onClick={() => submitDelete(row.id)}
                      aria-label={`Delete blackout ${row.name}`}
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                </div>
                <p className="text-sm">
                  {formatDisplay(row.startDate)} – {formatDisplay(row.endDate)}
                  {row.bufferDays > 0 && ` (± ${row.bufferDays}d buffer)`}
                </p>
                <p className="text-muted-foreground text-xs">
                  Adjusted: {formatDisplay(adjustedStart)} –{" "}
                  {formatDisplay(adjustedEnd)}
                </p>
              </div>
            );
          })}

          {adding && (
            <div className="rounded-lg border p-3 space-y-2">
              <div className="space-y-1">
                <Label htmlFor="blackout-name-new">Name</Label>
                <Input
                  id="blackout-name-new"
                  autoFocus
                  value={draft.name}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, name: e.target.value }))
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="blackout-start-new">Start</Label>
                  <Input
                    id="blackout-start-new"
                    type="date"
                    value={draft.startDate}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, startDate: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="blackout-end-new">End</Label>
                  <Input
                    id="blackout-end-new"
                    type="date"
                    value={draft.endDate}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, endDate: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="blackout-buffer-new">Buffer days</Label>
                <Input
                  id="blackout-buffer-new"
                  type="number"
                  min={0}
                  value={draft.bufferDays}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      bufferDays: Number(e.target.value) || 0,
                    }))
                  }
                />
              </div>
              <div className="flex gap-2">
                <Button size="sm" disabled={pending} onClick={submitNew}>
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={pending}
                  onClick={() => setAdding(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {!adding && (
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                setAdding(true);
                setDraft(emptyDraft);
                setError(null);
              }}
            >
              <Plus className="size-4" /> Add Blackout
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
