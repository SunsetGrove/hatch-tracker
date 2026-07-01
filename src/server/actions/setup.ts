"use server";

import { asc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/server/db";
import { farms, farmEggSources } from "@/server/db/schema";
import { requireFarmId } from "@/server/auth/session";
import {
  farmSettingsSchema,
  eggSourceListSchema,
  type FarmSettingsInput,
  type EggSourceListInput,
} from "@/lib/validation/setup.schema";

export interface ActionResult {
  success: boolean;
  error?: string;
}

/** Loads the current farm's row plus its egg-source list (ordered). */
export async function getFarmSetup() {
  const farmId = await requireFarmId();

  const [farm] = await db.select().from(farms).where(eq(farms.id, farmId)).limit(1);
  if (!farm) {
    throw new Error("Farm not found for current session");
  }

  const eggSources = await db
    .select()
    .from(farmEggSources)
    .where(eq(farmEggSources.farmId, farmId))
    .orderBy(asc(farmEggSources.sortOrder));

  return { farm, eggSources };
}

/** Saves farm info + incubator defaults. */
export async function saveFarmSettings(
  input: FarmSettingsInput
): Promise<ActionResult> {
  const farmId = await requireFarmId();

  const parsed = farmSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  await db
    .update(farms)
    .set({
      name: parsed.data.name,
      seasonYear: parsed.data.seasonYear,
      ownerContact: parsed.data.ownerContact ?? null,
      notesTagline: parsed.data.notesTagline ?? null,
      incTempDefault: parsed.data.incTempDefault,
      incHumidityDefault: parsed.data.incHumidityDefault,
      lockdownHumidityDefault: parsed.data.lockdownHumidityDefault,
    })
    .where(eq(farms.id, farmId));

  revalidatePath("/setup");
  revalidatePath("/trays");
  return { success: true };
}

/**
 * Replaces the farm's entire egg-source list in one shot (simplest
 * consistent way to persist add/remove/reorder from a client-managed
 * array without needing per-row ids for brand-new entries).
 */
export async function saveEggSources(
  input: EggSourceListInput
): Promise<ActionResult> {
  const farmId = await requireFarmId();

  const parsed = eggSourceListSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  await db.transaction(async (tx) => {
    await tx.delete(farmEggSources).where(eq(farmEggSources.farmId, farmId));
    if (parsed.data.eggSources.length > 0) {
      await tx.insert(farmEggSources).values(
        parsed.data.eggSources.map((label, index) => ({
          farmId,
          label,
          sortOrder: index,
        }))
      );
    }
  });

  revalidatePath("/setup");
  revalidatePath("/trays");
  return { success: true };
}
