"use server";

import { and, asc, eq, isNull, or } from "drizzle-orm";

import { db } from "@/server/db";
import {
  plannerBlackouts,
  plannerStreams,
  speciesRef,
} from "@/server/db/schema";
import { requireFarmId } from "@/server/auth/session";
import {
  plannerBlackoutSchema,
  plannerStreamSchema,
  type PlannerBlackoutInput,
  type PlannerStreamInput,
} from "@/lib/validation/planner.schema";

export interface ActionResult {
  success: boolean;
  error?: string;
}

function firstIssueMessage(error: { issues: { message: string }[] }): string {
  return error.issues[0]?.message ?? "Invalid input";
}

// ---------------------------------------------------------------------------
// Reads
// ---------------------------------------------------------------------------

/** All blackout windows for the current farm, oldest-created first. */
export async function listBlackouts() {
  const farmId = await requireFarmId();
  return db
    .select()
    .from(plannerBlackouts)
    .where(eq(plannerBlackouts.farmId, farmId))
    .orderBy(asc(plannerBlackouts.startDate));
}

/** All streams for the current farm, in sortOrder. */
export async function listStreams() {
  const farmId = await requireFarmId();
  return db
    .select()
    .from(plannerStreams)
    .where(eq(plannerStreams.farmId, farmId))
    .orderBy(asc(plannerStreams.sortOrder), asc(plannerStreams.createdAt));
}

/** Global species rows plus this farm's custom species, for the stream selector. */
export async function listSpeciesOptions() {
  const farmId = await requireFarmId();
  return db
    .select()
    .from(speciesRef)
    .where(or(isNull(speciesRef.farmId), eq(speciesRef.farmId, farmId)))
    .orderBy(asc(speciesRef.name));
}

// ---------------------------------------------------------------------------
// Blackout CRUD
// ---------------------------------------------------------------------------

export async function createBlackout(
  input: PlannerBlackoutInput
): Promise<ActionResult> {
  const farmId = await requireFarmId();
  const parsed = plannerBlackoutSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: firstIssueMessage(parsed.error) };
  }

  await db.insert(plannerBlackouts).values({
    farmId,
    ...parsed.data,
  });

  return { success: true };
}

export async function updateBlackout(
  id: string,
  input: PlannerBlackoutInput
): Promise<ActionResult> {
  const farmId = await requireFarmId();
  const parsed = plannerBlackoutSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: firstIssueMessage(parsed.error) };
  }

  await db
    .update(plannerBlackouts)
    .set(parsed.data)
    .where(and(eq(plannerBlackouts.id, id), eq(plannerBlackouts.farmId, farmId)));

  return { success: true };
}

export async function deleteBlackout(id: string): Promise<ActionResult> {
  const farmId = await requireFarmId();

  await db
    .delete(plannerBlackouts)
    .where(and(eq(plannerBlackouts.id, id), eq(plannerBlackouts.farmId, farmId)));

  return { success: true };
}

// ---------------------------------------------------------------------------
// Stream CRUD (cycles are derived, not persisted)
// ---------------------------------------------------------------------------

export async function createStream(
  input: PlannerStreamInput
): Promise<ActionResult> {
  const farmId = await requireFarmId();
  const parsed = plannerStreamSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: firstIssueMessage(parsed.error) };
  }

  await db.insert(plannerStreams).values({
    farmId,
    ...parsed.data,
  });

  return { success: true };
}

export async function updateStream(
  id: string,
  input: PlannerStreamInput
): Promise<ActionResult> {
  const farmId = await requireFarmId();
  const parsed = plannerStreamSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: firstIssueMessage(parsed.error) };
  }

  await db
    .update(plannerStreams)
    .set(parsed.data)
    .where(and(eq(plannerStreams.id, id), eq(plannerStreams.farmId, farmId)));

  return { success: true };
}

export async function deleteStream(id: string): Promise<ActionResult> {
  const farmId = await requireFarmId();

  await db
    .delete(plannerStreams)
    .where(and(eq(plannerStreams.id, id), eq(plannerStreams.farmId, farmId)));

  return { success: true };
}
