"use server";

import { and, eq, isNull, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/server/db";
import { speciesRef } from "@/server/db/schema";
import { requireFarmId } from "@/server/auth/session";
import { speciesSchema, type SpeciesInput } from "@/lib/validation/species.schema";

export interface ActionResult {
  success: boolean;
  error?: string;
  id?: string;
}

/**
 * Species available to the current farm: global rows (farmId IS NULL) plus
 * this farm's own custom rows. Global rows first (alphabetical), then
 * farm-custom rows (alphabetical) — matches the /species and /trays
 * pickers' expectations.
 */
export async function getFarmSpecies() {
  const farmId = await requireFarmId();

  const rows = await db
    .select()
    .from(speciesRef)
    .where(or(isNull(speciesRef.farmId), eq(speciesRef.farmId, farmId)));

  // Sort global-first then alphabetically within each group (done in JS to
  // avoid fighting Drizzle's boolean-ordering SQL quirks across dialects).
  return rows.sort((a, b) => {
    const aGlobal = a.farmId === null ? 0 : 1;
    const bGlobal = b.farmId === null ? 0 : 1;
    if (aGlobal !== bGlobal) return aGlobal - bGlobal;
    return a.name.localeCompare(b.name);
  });
}

/** Creates a brand-new farm-scoped custom species from scratch. */
export async function createCustomSpecies(
  input: SpeciesInput
): Promise<ActionResult> {
  const farmId = await requireFarmId();

  const parsed = speciesSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const [row] = await db
    .insert(speciesRef)
    .values({ ...parsed.data, farmId, isSystemDefault: false })
    .returning({ id: speciesRef.id });

  revalidatePath("/species");
  revalidatePath("/trays");
  return { success: true, id: row.id };
}

/** Updates a farm-owned custom species row (global rows cannot be edited). */
export async function updateCustomSpecies(
  id: string,
  input: SpeciesInput
): Promise<ActionResult> {
  const farmId = await requireFarmId();

  const parsed = speciesSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const result = await db
    .update(speciesRef)
    .set(parsed.data)
    .where(and(eq(speciesRef.id, id), eq(speciesRef.farmId, farmId)))
    .returning({ id: speciesRef.id });

  if (result.length === 0) {
    return { success: false, error: "Species not found or not editable" };
  }

  revalidatePath("/species");
  revalidatePath("/trays");
  return { success: true };
}

/**
 * "Copy & customize" — clones a global (or another farm's — shouldn't
 * happen, but we defensively only read global rows here) species row into
 * a new farm-scoped row that the farm can then edit freely.
 */
export async function copyGlobalSpecies(globalId: string): Promise<ActionResult> {
  const farmId = await requireFarmId();

  const [source] = await db
    .select()
    .from(speciesRef)
    .where(and(eq(speciesRef.id, globalId), isNull(speciesRef.farmId)))
    .limit(1);

  if (!source) {
    return { success: false, error: "Global species not found" };
  }

  const [row] = await db
    .insert(speciesRef)
    .values({
      farmId,
      name: `${source.name} (Custom)`,
      hatchDays: source.hatchDays,
      candleDay: source.candleDay,
      lockdownDay: source.lockdownDay,
      pickupDay: source.pickupDay,
      forcedAirTempF: source.forcedAirTempF,
      stillAirTempF: source.stillAirTempF,
      incHumidityPct: source.incHumidityPct,
      lockdownHumidityPct: source.lockdownHumidityPct,
      notes: source.notes,
      isSystemDefault: false,
    })
    .returning({ id: speciesRef.id });

  revalidatePath("/species");
  revalidatePath("/trays");
  return { success: true, id: row.id };
}

/** Deletes a farm-owned custom species row (restricted if in use by a tray, per FK). */
export async function deleteCustomSpecies(id: string): Promise<ActionResult> {
  const farmId = await requireFarmId();

  try {
    const result = await db
      .delete(speciesRef)
      .where(and(eq(speciesRef.id, id), eq(speciesRef.farmId, farmId)))
      .returning({ id: speciesRef.id });

    if (result.length === 0) {
      return { success: false, error: "Species not found or not deletable" };
    }
  } catch {
    return {
      success: false,
      error: "Cannot delete a species that is in use by one or more trays.",
    };
  }

  revalidatePath("/species");
  revalidatePath("/trays");
  return { success: true };
}
