"use server";

import { revalidatePath } from "next/cache";
import { and, desc, eq, ilike, ne, sql } from "drizzle-orm";

import { db } from "@/server/db";
import { sales, speciesRef, trays } from "@/server/db/schema";
import { requireFarmId } from "@/server/auth/session";
import {
  saleSchema,
  saleUpdateSchema,
  type SaleInput,
  type SaleUpdateInput,
} from "@/lib/validation/sales.schema";
import {
  balanceDueCents,
  paidInFull,
  totalSaleCents,
} from "@/lib/calc/sales-calc";

export interface ActionResult {
  success: boolean;
  error?: string;
}

/**
 * Recomputes the derived money fields from raw inputs using the shared
 * calc-lib functions. This is the ONLY place server-side that should ever
 * write totalSaleCents/balanceDueCents/paidInFull — never trust a
 * client-supplied value for these.
 */
function computeDerivedFields(qty: number, pricePerUnitCents: number, depositReceivedCents: number) {
  const total = totalSaleCents(qty, pricePerUnitCents);
  const balance = balanceDueCents(total, depositReceivedCents);
  return {
    totalSaleCents: total,
    balanceDueCents: balance,
    paidInFull: paidInFull(balance),
  };
}

/**
 * Lists every sale for the current farm (most recent sale date first),
 * along with the species name so the table/cards can render without an
 * extra client-side lookup.
 */
export async function listSales() {
  const farmId = await requireFarmId();

  return db
    .select({
      id: sales.id,
      saleDate: sales.saleDate,
      buyerName: sales.buyerName,
      buyerContact: sales.buyerContact,
      buyerNotes: sales.buyerNotes,
      speciesId: sales.speciesId,
      speciesName: speciesRef.name,
      breedStrain: sales.breedStrain,
      saleType: sales.saleType,
      qty: sales.qty,
      pricePerUnitCents: sales.pricePerUnitCents,
      totalSaleCents: sales.totalSaleCents,
      depositReceivedCents: sales.depositReceivedCents,
      balanceDueCents: sales.balanceDueCents,
      paidInFull: sales.paidInFull,
      paymentMethod: sales.paymentMethod,
      fromHatchTrayId: sales.fromHatchTrayId,
      fromHatchLabel: sales.fromHatchLabel,
      fromHatchBatchTrayId: trays.batchTrayId,
      salePickupDate: sales.salePickupDate,
      createdAt: sales.createdAt,
      updatedAt: sales.updatedAt,
    })
    .from(sales)
    .leftJoin(speciesRef, eq(sales.speciesId, speciesRef.id))
    .leftJoin(trays, eq(sales.fromHatchTrayId, trays.id))
    .where(eq(sales.farmId, farmId))
    .orderBy(desc(sales.saleDate), desc(sales.createdAt));
}

export type SaleListItem = Awaited<ReturnType<typeof listSales>>[number];

/**
 * Summary stats for the stat-card row, computed via real SQL aggregates
 * (not app-layer loops):
 *  - YTD Revenue: SUM(totalSaleCents) WHERE year(saleDate) = current year
 *  - YTD Birds Sold: SUM(qty) WHERE year(saleDate) = current year AND
 *    saleType != 'hatching_eggs' (eggs are excluded from "birds sold")
 *  - Unpaid Balance: SUM(balanceDueCents) WHERE paidInFull = false
 *    (all-time, not just YTD, since it represents outstanding money owed)
 */
export async function getSalesSummary() {
  const farmId = await requireFarmId();
  const currentYear = new Date().getFullYear();

  const [ytdRevenueRow] = await db
    .select({
      total: sql<string>`coalesce(sum(${sales.totalSaleCents}), 0)`,
    })
    .from(sales)
    .where(
      and(
        eq(sales.farmId, farmId),
        sql`extract(year from ${sales.saleDate}) = ${currentYear}`
      )
    );

  const [ytdBirdsSoldRow] = await db
    .select({
      total: sql<string>`coalesce(sum(${sales.qty}), 0)`,
    })
    .from(sales)
    .where(
      and(
        eq(sales.farmId, farmId),
        sql`extract(year from ${sales.saleDate}) = ${currentYear}`,
        ne(sales.saleType, "hatching_eggs")
      )
    );

  const [unpaidBalanceRow] = await db
    .select({
      total: sql<string>`coalesce(sum(${sales.balanceDueCents}), 0)`,
    })
    .from(sales)
    .where(and(eq(sales.farmId, farmId), eq(sales.paidInFull, false)));

  return {
    ytdRevenueCents: Number(ytdRevenueRow?.total ?? 0),
    ytdBirdsSold: Number(ytdBirdsSoldRow?.total ?? 0),
    unpaidBalanceCents: Number(unpaidBalanceRow?.total ?? 0),
  };
}

/**
 * Searches this farm's trays (active AND archived — state doesn't matter
 * for search) by partial Batch/Tray ID match, for the "From Hatch"
 * combobox. Limited to 10 results.
 */
export async function searchTraysForSale(query: string) {
  const farmId = await requireFarmId();
  const trimmed = query.trim();

  const conditions = [eq(trays.farmId, farmId)];
  if (trimmed.length > 0) {
    conditions.push(ilike(trays.batchTrayId, `%${trimmed}%`));
  }

  return db
    .select({
      id: trays.id,
      batchTrayId: trays.batchTrayId,
      speciesId: trays.speciesId,
      state: trays.state,
    })
    .from(trays)
    .where(and(...conditions))
    .orderBy(desc(trays.setDate))
    .limit(10);
}

/**
 * Species available to this farm: global (farmId IS NULL) + this farm's
 * custom rows, for the Species select.
 */
export async function listSpeciesForSale() {
  const farmId = await requireFarmId();

  return db
    .select({ id: speciesRef.id, name: speciesRef.name })
    .from(speciesRef)
    .where(sql`${speciesRef.farmId} is null or ${speciesRef.farmId} = ${farmId}`)
    .orderBy(speciesRef.name);
}

export async function createSale(input: SaleInput): Promise<ActionResult> {
  const farmId = await requireFarmId();

  const parsed = saleSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const data = parsed.data;
  const derived = computeDerivedFields(
    data.qty,
    data.pricePerUnitCents,
    data.depositReceivedCents
  );

  await db.insert(sales).values({
    farmId,
    saleDate: data.saleDate,
    buyerName: data.buyerName,
    buyerContact: data.buyerContact ?? null,
    buyerNotes: data.buyerNotes ?? null,
    speciesId: data.speciesId ?? null,
    breedStrain: data.breedStrain ?? null,
    saleType: data.saleType,
    qty: data.qty,
    pricePerUnitCents: data.pricePerUnitCents,
    depositReceivedCents: data.depositReceivedCents,
    paymentMethod: data.paymentMethod ?? null,
    fromHatchTrayId: data.fromHatchTrayId ?? null,
    fromHatchLabel: data.fromHatchLabel ?? null,
    salePickupDate: data.salePickupDate ?? null,
    ...derived,
  });

  revalidatePath("/sales");
  return { success: true };
}

export async function updateSale(
  id: string,
  input: SaleUpdateInput
): Promise<ActionResult> {
  const farmId = await requireFarmId();

  const parsed = saleUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const [existing] = await db
    .select()
    .from(sales)
    .where(and(eq(sales.id, id), eq(sales.farmId, farmId)))
    .limit(1);

  if (!existing) {
    return { success: false, error: "Sale not found" };
  }

  const data = parsed.data;
  const merged = {
    qty: data.qty ?? existing.qty,
    pricePerUnitCents: data.pricePerUnitCents ?? existing.pricePerUnitCents,
    depositReceivedCents:
      data.depositReceivedCents ?? existing.depositReceivedCents,
  };
  const derived = computeDerivedFields(
    merged.qty,
    merged.pricePerUnitCents,
    merged.depositReceivedCents
  );

  await db
    .update(sales)
    .set({
      ...(data.saleDate !== undefined ? { saleDate: data.saleDate } : {}),
      ...(data.buyerName !== undefined ? { buyerName: data.buyerName } : {}),
      ...(data.buyerContact !== undefined
        ? { buyerContact: data.buyerContact }
        : {}),
      ...(data.buyerNotes !== undefined
        ? { buyerNotes: data.buyerNotes }
        : {}),
      ...(data.speciesId !== undefined ? { speciesId: data.speciesId } : {}),
      ...(data.breedStrain !== undefined
        ? { breedStrain: data.breedStrain }
        : {}),
      ...(data.saleType !== undefined ? { saleType: data.saleType } : {}),
      ...(data.paymentMethod !== undefined
        ? { paymentMethod: data.paymentMethod }
        : {}),
      ...(data.fromHatchTrayId !== undefined
        ? { fromHatchTrayId: data.fromHatchTrayId }
        : {}),
      ...(data.fromHatchLabel !== undefined
        ? { fromHatchLabel: data.fromHatchLabel }
        : {}),
      ...(data.salePickupDate !== undefined
        ? { salePickupDate: data.salePickupDate }
        : {}),
      qty: merged.qty,
      pricePerUnitCents: merged.pricePerUnitCents,
      depositReceivedCents: merged.depositReceivedCents,
      ...derived,
      updatedAt: new Date(),
    })
    .where(and(eq(sales.id, id), eq(sales.farmId, farmId)));

  revalidatePath("/sales");
  return { success: true };
}

export async function deleteSale(id: string): Promise<ActionResult> {
  const farmId = await requireFarmId();

  await db
    .delete(sales)
    .where(and(eq(sales.id, id), eq(sales.farmId, farmId)));

  revalidatePath("/sales");
  return { success: true };
}
