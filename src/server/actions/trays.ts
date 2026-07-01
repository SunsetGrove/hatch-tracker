"use server";

import { and, asc, eq, isNotNull, isNull, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/server/db";
import { trays, speciesRef, farmEggSources, farms } from "@/server/db/schema";
import { requireFarmId } from "@/server/auth/session";
import {
  traySchema,
  archiveTraySchema,
  trayFieldPatchSchema,
  type TrayInput,
  type ArchiveTrayInput,
  type TrayFieldPatchInput,
} from "@/lib/validation/tray.schema";

export interface ActionResult {
  success: boolean;
  error?: string;
  id?: string;
}

/** Every active tray for the current farm, with its species row joined in. */
export async function getActiveTrays() {
  const farmId = await requireFarmId();

  const rows = await db.query.trays.findMany({
    where: and(eq(trays.farmId, farmId), eq(trays.state, "active")),
    with: { species: true },
    orderBy: [asc(trays.setDate)],
  });

  return rows;
}

/**
 * Everything the /trays screen needs besides the tray rows themselves:
 * farm incubator defaults (to pre-fill "New Tray"), the farm's species
 * list (global + custom, same rule as /species), the egg-source picklist,
 * and distinct existing batchTrayId values (datalist autocomplete source).
 */
export async function getTraysScreenContext() {
  const farmId = await requireFarmId();

  const [farm] = await db.select().from(farms).where(eq(farms.id, farmId)).limit(1);
  if (!farm) {
    throw new Error("Farm not found for current session");
  }

  const [species, eggSources, batchTrayIdRows] = await Promise.all([
    db
      .select()
      .from(speciesRef)
      .where(or(isNull(speciesRef.farmId), eq(speciesRef.farmId, farmId))),
    db
      .select()
      .from(farmEggSources)
      .where(eq(farmEggSources.farmId, farmId))
      .orderBy(asc(farmEggSources.sortOrder)),
    db
      .selectDistinct({ batchTrayId: trays.batchTrayId })
      .from(trays)
      .where(and(eq(trays.farmId, farmId), isNotNull(trays.batchTrayId))),
  ]);

  const sortedSpecies = species.sort((a, b) => {
    const aGlobal = a.farmId === null ? 0 : 1;
    const bGlobal = b.farmId === null ? 0 : 1;
    if (aGlobal !== bGlobal) return aGlobal - bGlobal;
    return a.name.localeCompare(b.name);
  });

  return {
    farm,
    species: sortedSpecies,
    eggSources,
    batchTrayIds: batchTrayIdRows.map((r) => r.batchTrayId).filter(Boolean),
  };
}

/** Creates a new active tray. */
export async function createTray(input: TrayInput): Promise<ActionResult> {
  const farmId = await requireFarmId();

  const parsed = traySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const [row] = await db
    .insert(trays)
    .values({ ...parsed.data, farmId, state: "active" })
    .returning({ id: trays.id });

  revalidatePath("/trays");
  return { success: true, id: row.id };
}

/**
 * Inline-edit a single field on an active tray (desktop table's
 * click/tab-to-edit cells). Scoped to the current farm and to active
 * trays only — archived trays are edited from /archive (Phase C), not here.
 */
export async function updateTrayField(
  trayId: string,
  patch: TrayFieldPatchInput
): Promise<ActionResult> {
  const farmId = await requireFarmId();

  const parsed = trayFieldPatchSchema.safeParse(patch);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { field, value } = parsed.data;

  // Re-validate the single field's value through the full tray schema's
  // shape for that key so numeric coercion/bounds rules stay centralized.
  const fieldSchema = traySchema.shape[field as keyof typeof traySchema.shape];
  const fieldResult = fieldSchema.safeParse(value);
  if (!fieldResult.success) {
    return {
      success: false,
      error: fieldResult.error.issues[0]?.message ?? "Invalid value",
    };
  }

  const result = await db
    .update(trays)
    .set({ [field]: fieldResult.data, updatedAt: new Date() })
    .where(
      and(eq(trays.id, trayId), eq(trays.farmId, farmId), eq(trays.state, "active"))
    )
    .returning({ id: trays.id });

  if (result.length === 0) {
    return { success: false, error: "Tray not found" };
  }

  revalidatePath("/trays");
  return { success: true };
}

/** Moves an active tray to the archive — single UPDATE flipping `state`. */
export async function archiveTray(
  trayId: string,
  input: ArchiveTrayInput
): Promise<ActionResult> {
  const farmId = await requireFarmId();

  const parsed = archiveTraySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const result = await db
    .update(trays)
    .set({
      state: "archived",
      pickupDateActual: parsed.data.pickupDateActual ?? null,
      outcomeNotes: parsed.data.outcomeNotes ?? null,
      archiveSeasonYear: parsed.data.archiveSeasonYear ?? null,
      archivedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(
      and(eq(trays.id, trayId), eq(trays.farmId, farmId), eq(trays.state, "active"))
    )
    .returning({ id: trays.id });

  if (result.length === 0) {
    return { success: false, error: "Tray not found" };
  }

  revalidatePath("/trays");
  revalidatePath("/archive");
  return { success: true };
}
