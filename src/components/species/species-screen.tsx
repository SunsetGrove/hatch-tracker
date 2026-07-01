"use client";

import * as React from "react";
import { toast } from "sonner";
import { Copy, Pencil, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SpeciesFormDialog } from "@/components/species/species-form-dialog";
import { SpeciesTips } from "@/components/species/species-tips";
import { copyGlobalSpecies, deleteCustomSpecies } from "@/server/actions/species";
import type { SpeciesRef } from "@/types";

interface SpeciesScreenProps {
  species: SpeciesRef[];
}

export function SpeciesScreen({ species }: SpeciesScreenProps) {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<SpeciesRef | null>(null);
  const [copyingId, setCopyingId] = React.useState<string | null>(null);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(row: SpeciesRef) {
    setEditing(row);
    setDialogOpen(true);
  }

  async function handleCopy(row: SpeciesRef) {
    setCopyingId(row.id);
    try {
      const result = await copyGlobalSpecies(row.id);
      if (result.success) {
        toast.success(`Copied "${row.name}" — now editable for your farm`);
      } else {
        toast.error(result.error ?? "Failed to copy species");
      }
    } finally {
      setCopyingId(null);
    }
  }

  async function handleDelete(row: SpeciesRef) {
    if (!window.confirm(`Delete "${row.name}" from your species list?`)) return;
    setDeletingId(row.id);
    try {
      const result = await deleteCustomSpecies(row.id);
      if (result.success) {
        toast.success("Species deleted");
      } else {
        toast.error(result.error ?? "Failed to delete species");
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {species.length} species available · global reference rows are
          read-only, copy one to customize.
        </p>
        <Button onClick={openCreate}>
          <Plus className="size-4" />
          Add Custom Species
        </Button>
      </div>

      {/* Desktop table */}
      <Card className="hidden lg:block">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="sticky left-0 bg-background">Name</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Hatch Day</TableHead>
                <TableHead>Candle Day</TableHead>
                <TableHead>Lockdown Day</TableHead>
                <TableHead>Pickup Day</TableHead>
                <TableHead>Forced-Air Temp</TableHead>
                <TableHead>Still-Air Temp</TableHead>
                <TableHead>Inc Humidity</TableHead>
                <TableHead>Lockdown Humidity</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead className="sticky right-0 bg-background text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {species.map((row) => {
                const isGlobal = row.farmId === null;
                return (
                  <TableRow key={row.id}>
                    <TableCell className="sticky left-0 bg-background font-medium">
                      {row.name}
                    </TableCell>
                    <TableCell>
                      <Badge variant={isGlobal ? "secondary" : "outline"}>
                        {isGlobal ? "Global" : "Custom"}
                      </Badge>
                    </TableCell>
                    <TableCell>{row.hatchDays}</TableCell>
                    <TableCell>{row.candleDay}</TableCell>
                    <TableCell>{row.lockdownDay}</TableCell>
                    <TableCell>{row.pickupDay}</TableCell>
                    <TableCell>{row.forcedAirTempF ?? "-"}</TableCell>
                    <TableCell>{row.stillAirTempF ?? "-"}</TableCell>
                    <TableCell>{row.incHumidityPct ?? "-"}</TableCell>
                    <TableCell>{row.lockdownHumidityPct ?? "-"}</TableCell>
                    <TableCell className="max-w-[200px] truncate whitespace-normal text-muted-foreground">
                      {row.notes ?? "-"}
                    </TableCell>
                    <TableCell className="sticky right-0 bg-background text-right">
                      {isGlobal ? (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={copyingId === row.id}
                          onClick={() => handleCopy(row)}
                        >
                          <Copy className="size-4" />
                          {copyingId === row.id ? "Copying…" : "Copy & customize"}
                        </Button>
                      ) : (
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEdit(row)}
                          >
                            <Pencil className="size-4" />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-destructive"
                            disabled={deletingId === row.id}
                            onClick={() => handleDelete(row)}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Mobile card list */}
      <div className="space-y-3 lg:hidden">
        {species.map((row) => {
          const isGlobal = row.farmId === null;
          return (
            <Card key={row.id}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base">{row.name}</CardTitle>
                  <Badge variant={isGlobal ? "secondary" : "outline"}>
                    {isGlobal ? "Global" : "Custom"}
                  </Badge>
                </div>
                <CardDescription>
                  Hatch day {row.hatchDays} · Candle day {row.candleDay} ·
                  Lockdown day {row.lockdownDay} · Pickup day {row.pickupDay}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible>
                  <AccordionItem value="detail" className="border-b-0">
                    <AccordionTrigger className="py-1 text-sm">
                      Full detail
                    </AccordionTrigger>
                    <AccordionContent className="space-y-1 text-sm text-muted-foreground">
                      <p>Forced-air temp: {row.forcedAirTempF ?? "-"}</p>
                      <p>Still-air temp: {row.stillAirTempF ?? "-"}</p>
                      <p>Inc humidity: {row.incHumidityPct ?? "-"}</p>
                      <p>Lockdown humidity: {row.lockdownHumidityPct ?? "-"}</p>
                      {row.notes && <p>Notes: {row.notes}</p>}
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
                <div className="mt-3 flex justify-end gap-2">
                  {isGlobal ? (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={copyingId === row.id}
                      onClick={() => handleCopy(row)}
                    >
                      <Copy className="size-4" />
                      {copyingId === row.id ? "Copying…" : "Copy & customize"}
                    </Button>
                  ) : (
                    <>
                      <Button variant="outline" size="sm" onClick={() => openEdit(row)}>
                        <Pencil className="size-4" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-destructive"
                        disabled={deletingId === row.id}
                        onClick={() => handleDelete(row)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <SpeciesTips />

      <SpeciesFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
      />
    </div>
  );
}
