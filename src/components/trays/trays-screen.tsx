"use client";

import * as React from "react";
import { Settings2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NewTrayTrigger } from "@/components/trays/new-tray-trigger";
import { ArchiveTrayDialog } from "@/components/trays/archive-tray-dialog";
import { TraysTable } from "@/components/trays/trays-table";
import { TrayCardList } from "@/components/trays/tray-card-list";
import {
  COLUMN_GROUPS,
  defaultColumnGroupState,
  type ColumnGroupId,
} from "@/components/trays/column-groups";
import type { TrayWithSpecies } from "@/components/trays/tray-derived";
import type { Farm, FarmEggSource, SpeciesRef } from "@/types";

interface TraysScreenProps {
  initialTrays: TrayWithSpecies[];
  farm: Farm;
  species: SpeciesRef[];
  eggSources: FarmEggSource[];
  batchTrayIds: string[];
}

export function TraysScreen({
  initialTrays,
  farm,
  species,
  eggSources,
  batchTrayIds,
}: TraysScreenProps) {
  const [trays, setTrays] = React.useState<TrayWithSpecies[]>(initialTrays);
  // Re-sync local optimistic-update state when the server gives us a fresh
  // `initialTrays` (e.g. after revalidatePath following a mutation) without
  // calling setState inside an effect — "adjust state during render" per
  // https://react.dev/learn/you-might-not-need-an-effect.
  const [prevInitialTrays, setPrevInitialTrays] = React.useState(initialTrays);
  if (initialTrays !== prevInitialTrays) {
    setPrevInitialTrays(initialTrays);
    setTrays(initialTrays);
  }
  const [columnGroups, setColumnGroups] = React.useState(defaultColumnGroupState());
  const [archivingTray, setArchivingTray] = React.useState<TrayWithSpecies | null>(
    null
  );

  function patchTray(trayId: string, patch: Partial<TrayWithSpecies>) {
    setTrays((prev) =>
      prev.map((t) => (t.id === trayId ? { ...t, ...patch } : t))
    );
  }

  function toggleGroup(id: ColumnGroupId) {
    setColumnGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleArchived(trayId: string) {
    setTrays((prev) => prev.filter((t) => t.id !== trayId));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {trays.length} active {trays.length === 1 ? "tray" : "trays"}
        </p>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="hidden lg:inline-flex">
                <Settings2 className="size-4" />
                Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Column Groups</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {COLUMN_GROUPS.map((group) => (
                <DropdownMenuCheckboxItem
                  key={group.id}
                  checked={columnGroups[group.id]}
                  onCheckedChange={() => toggleGroup(group.id)}
                  onSelect={(e) => e.preventDefault()}
                >
                  {group.label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <NewTrayTrigger
            farm={farm}
            species={species}
            eggSources={eggSources}
            batchTrayIds={batchTrayIds}
          />
        </div>
      </div>

      {trays.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
          No active trays yet. Create your first tray to start tracking an
          incubation batch.
        </div>
      ) : (
        <>
          <div className="hidden lg:block">
            <TraysTable
              trays={trays}
              columnGroups={columnGroups}
              onPatchTray={patchTray}
              onRequestArchive={setArchivingTray}
            />
          </div>
          <div className="lg:hidden">
            <TrayCardList
              trays={trays}
              onPatchTray={patchTray}
              onRequestArchive={setArchivingTray}
            />
          </div>
        </>
      )}

      <ArchiveTrayDialog
        tray={archivingTray}
        currentSeasonYear={farm.seasonYear}
        onClose={(archived) => {
          if (archived && archivingTray) handleArchived(archivingTray.id);
          setArchivingTray(null);
        }}
      />
    </div>
  );
}
