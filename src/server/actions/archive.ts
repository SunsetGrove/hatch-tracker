"use server";

import { revalidatePath } from "next/cache";
import { and, asc, desc, eq, gte, ilike, lte, sql } from "drizzle-orm";

import { db } from "@/server/db";
import { trays, speciesRef, type Tray } from "@/server/db/schema";
import { requireFarmId } from "@/server/auth/session";
import {
  archivedTrayEditSchema,
  type ArchivedTrayEditInput,
} from "@/lib/validation/tray.schema";

// ---------------------------------------------------------------------------
// List query
// ---------------------------------------------------------------------------

export interface ArchiveFilters {
  speciesId?: string;
  breedStrain?: string;
  seasonYear?: number;
  dateFrom?: string; // YYYY-MM-DD, matched against setDate
  dateTo?: string; // YYYY-MM-DD, matched against setDate
}

export interface ArchivedTrayRow extends Tray {
  speciesName: string;
}

/**
 * Query `trays WHERE farmId = :farmId AND state = 'archived'`, joined to
 * species_ref for display name, sorted most-recently-archived first
 * (falls back to updatedAt/setDate for rows archived without archivedAt
 * populated, so the list still works regardless of how a row got archived —
 * e.g. rows inserted directly via SQL/seed for testing).
 */
export async function getArchivedTrays(
  filters: ArchiveFilters = {}
): Promise<ArchivedTrayRow[]> {
  const farmId = await requireFarmId();

  const conditions = [eq(trays.farmId, farmId), eq(trays.state, "archived")];

  if (filters.speciesId) {
    conditions.push(eq(trays.speciesId, filters.speciesId));
  }
  if (filters.breedStrain) {
    conditions.push(ilike(trays.breedStrain, filters.breedStrain));
  }
  if (filters.seasonYear != null) {
    conditions.push(eq(trays.archiveSeasonYear, filters.seasonYear));
  }
  if (filters.dateFrom) {
    conditions.push(gte(trays.setDate, filters.dateFrom));
  }
  if (filters.dateTo) {
    conditions.push(lte(trays.setDate, filters.dateTo));
  }

  const rows = await db
    .select({
      tray: trays,
      speciesName: speciesRef.name,
    })
    .from(trays)
    .innerJoin(speciesRef, eq(trays.speciesId, speciesRef.id))
    .where(and(...conditions))
    .orderBy(
      desc(sql`coalesce(${trays.archivedAt}, ${trays.updatedAt})`),
      desc(trays.setDate)
    );

  return rows.map((row) => ({ ...row.tray, speciesName: row.speciesName }));
}

/** Distinct species present among a farm's archived trays, for the filter dropdown. */
export async function getArchivedSpeciesOptions(): Promise<
  { id: string; name: string }[]
> {
  const farmId = await requireFarmId();

  const rows = await db
    .selectDistinct({ id: speciesRef.id, name: speciesRef.name })
    .from(trays)
    .innerJoin(speciesRef, eq(trays.speciesId, speciesRef.id))
    .where(and(eq(trays.farmId, farmId), eq(trays.state, "archived")))
    .orderBy(asc(speciesRef.name));

  return rows;
}

/** Distinct breed/strain strings present among a farm's archived trays. */
export async function getArchivedBreedOptions(): Promise<string[]> {
  const farmId = await requireFarmId();

  const rows = await db
    .selectDistinct({ breedStrain: trays.breedStrain })
    .from(trays)
    .where(
      and(
        eq(trays.farmId, farmId),
        eq(trays.state, "archived"),
        sql`${trays.breedStrain} is not null and trim(${trays.breedStrain}) <> ''`
      )
    )
    .orderBy(asc(trays.breedStrain));

  return rows
    .map((row) => row.breedStrain)
    .filter((value): value is string => Boolean(value));
}

/** Distinct archive season/year values present among a farm's archived trays. */
export async function getArchivedSeasonYearOptions(): Promise<number[]> {
  const farmId = await requireFarmId();

  const rows = await db
    .selectDistinct({ year: trays.archiveSeasonYear })
    .from(trays)
    .where(
      and(
        eq(trays.farmId, farmId),
        eq(trays.state, "archived"),
        sql`${trays.archiveSeasonYear} is not null`
      )
    )
    .orderBy(desc(trays.archiveSeasonYear));

  return rows
    .map((row) => row.year)
    .filter((value): value is number => value != null);
}

// ---------------------------------------------------------------------------
// Update action (corrections)
// ---------------------------------------------------------------------------

export interface UpdateArchivedTrayResult {
  success: boolean;
  error?: string;
}

/**
 * Updates an archived tray's fields (core + archive-only) for
 * after-the-fact corrections — e.g. fixing a typo in Outcome Notes or a
 * funnel count. Farm-scoped: the WHERE clause requires both the tray id
 * and the current session's farmId, so a request can never touch another
 * farm's row. Does not change `state` or `archivedAt` — this is not an
 * unarchive action.
 */
export async function updateArchivedTray(
  trayId: string,
  input: ArchivedTrayEditInput
): Promise<UpdateArchivedTrayResult> {
  const farmId = await requireFarmId();

  const parsed = archivedTrayEditSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const data = parsed.data;

  const [existing] = await db
    .select({ id: trays.id })
    .from(trays)
    .where(
      and(eq(trays.id, trayId), eq(trays.farmId, farmId), eq(trays.state, "archived"))
    )
    .limit(1);

  if (!existing) {
    return { success: false, error: "Archived tray not found" };
  }

  await db
    .update(trays)
    .set({
      batchTrayId: data.batchTrayId,
      speciesId: data.speciesId,
      breedStrain: data.breedStrain ?? null,
      eggSource: data.eggSource ?? null,
      sourceNotes: data.sourceNotes ?? null,
      eggAgeAtSetDays: data.eggAgeAtSetDays ?? null,
      setDate: data.setDate,
      eggsSet: data.eggsSet,
      viableAtCandle: data.viableAtCandle ?? null,
      intoLockdown: data.intoLockdown ?? null,
      hatched: data.hatched ?? null,
      deadInShell: data.deadInShell ?? null,
      culledWeak: data.culledWeak ?? null,
      incTempF: data.incTempF ?? null,
      incHumidityPct: data.incHumidityPct ?? null,
      lockdownHumidityPct: data.lockdownHumidityPct ?? null,
      notes: data.notes ?? null,
      pickupDateActual: data.pickupDateActual ?? null,
      outcomeNotes: data.outcomeNotes ?? null,
      archiveSeasonYear: data.archiveSeasonYear ?? null,
      updatedAt: new Date(),
    })
    .where(and(eq(trays.id, trayId), eq(trays.farmId, farmId)));

  revalidatePath("/archive");
  revalidatePath("/dashboard");

  return { success: true };
}
