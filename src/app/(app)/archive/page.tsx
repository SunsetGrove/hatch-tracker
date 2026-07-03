import type { Metadata } from "next";
import { isNull, or, eq } from "drizzle-orm";

import { db } from "@/server/db";
import { speciesRef } from "@/server/db/schema";
import { requireFarmId } from "@/server/auth/session";
import {
  getArchivedBreedOptions,
  getArchivedSeasonYearOptions,
  getArchivedSpeciesOptions,
  getArchivedTrays,
  type ArchiveFilters as ArchiveFiltersInput,
} from "@/server/actions/archive";
import { ArchiveFilters } from "@/components/archive/archive-filters";
import { ArchiveView } from "@/components/archive/archive-view";
import type { SpeciesDaysLookup } from "@/components/archive/archive-table";

export const metadata: Metadata = { title: "Archive | Hatch Tracker" };

export default async function ArchivePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const farmId = await requireFarmId();
  const params = await searchParams;

  const filters: ArchiveFiltersInput = {
    speciesId: asString(params.speciesId),
    breedStrain: asString(params.breedStrain),
    seasonYear: asString(params.seasonYear)
      ? Number(asString(params.seasonYear))
      : undefined,
    dateFrom: asString(params.dateFrom),
    dateTo: asString(params.dateTo),
  };

  const [rows, speciesOptionsForFilter, breedOptions, seasonYearOptions, allSpecies] =
    await Promise.all([
      getArchivedTrays(filters),
      getArchivedSpeciesOptions(),
      getArchivedBreedOptions(),
      getArchivedSeasonYearOptions(),
      // Full species list (global + farm-scoped) for the edit form's
      // species picker, not just species already present in the archive.
      db
        .select({
          id: speciesRef.id,
          name: speciesRef.name,
          hatchDays: speciesRef.hatchDays,
          candleDay: speciesRef.candleDay,
          lockdownDay: speciesRef.lockdownDay,
        })
        .from(speciesRef)
        .where(or(isNull(speciesRef.farmId), eq(speciesRef.farmId, farmId))),
    ]);

  const speciesDays: SpeciesDaysLookup = Object.fromEntries(
    allSpecies.map((s) => [
      s.id,
      { candleDay: s.candleDay, lockdownDay: s.lockdownDay, hatchDays: s.hatchDays },
    ])
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Archive</h1>
        <p className="text-muted-foreground">
          Completed hatch batches. Tap a row or card to fix a typo or correct a funnel count.
        </p>
      </div>

      <ArchiveFilters
        options={{
          species: speciesOptionsForFilter,
          breeds: breedOptions,
          seasonYears: seasonYearOptions,
        }}
      />

      <ArchiveView
        rows={rows}
        speciesDays={speciesDays}
        speciesOptions={allSpecies.map((s) => ({ id: s.id, name: s.name }))}
        hasActiveFilters={Object.values(filters).some((v) => v !== undefined)}
      />
    </div>
  );
}

function asString(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value || undefined;
}
