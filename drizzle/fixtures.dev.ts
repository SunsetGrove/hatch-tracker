/**
 * DEV-ONLY fixture loader for local manual verification of the Archive and
 * Dashboard screens (Phase C). Not part of the app's runtime seed path —
 * `drizzle/seed.ts` remains the only script referenced by `pnpm db:seed`.
 *
 * Usage: DATABASE_URL=... pnpm tsx drizzle/fixtures.dev.ts
 */
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { isNull, eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

import {
  users,
  farms,
  farmEggSources,
  speciesRef,
  trays,
  sales,
} from "../src/server/db/schema";

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL environment variable is required");
  }
  const client = postgres(process.env.DATABASE_URL);
  const db = drizzle(client);

  const email = "fixture@example.com";
  const passwordHash = await bcrypt.hash("password123", 10);

  let [user] = await db.select().from(users).where(eq(users.email, email));
  if (!user) {
    [user] = await db.insert(users).values({ email, passwordHash }).returning();
  }

  let [farm] = await db.select().from(farms).where(eq(farms.ownerUserId, user.id));
  if (!farm) {
    [farm] = await db
      .insert(farms)
      .values({
        ownerUserId: user.id,
        name: "Fixture Farm",
        seasonYear: 2026,
        ownerContact: "fixture@example.com",
        notesTagline: "Test fixtures for Phase C verification",
      })
      .returning();

    await db.insert(farmEggSources).values([
      { farmId: farm.id, label: "Own Flock", sortOrder: 0 },
      { farmId: farm.id, label: "Shipped", sortOrder: 1 },
      { farmId: farm.id, label: "Local Purchase", sortOrder: 2 },
      { farmId: farm.id, label: "Trade", sortOrder: 3 },
      { farmId: farm.id, label: "Other", sortOrder: 4 },
    ]);
  }

  console.log("Farm ID:", farm.id);

  const species = await db.select().from(speciesRef).where(isNull(speciesRef.farmId));
  const byName = Object.fromEntries(species.map((s) => [s.name, s]));

  const chicken = byName["Chicken"];
  const duck = byName["Duck"];
  const turkey = byName["Turkey"];

  // Clear any prior fixture trays/sales for idempotency
  await db.delete(sales).where(eq(sales.farmId, farm.id));
  await db.delete(trays).where(eq(trays.farmId, farm.id));

  const archivedTrayRows = [
    {
      farmId: farm.id,
      state: "archived" as const,
      batchTrayId: "B-2026-001",
      speciesId: chicken.id,
      breedStrain: "Rhode Island Red",
      eggSource: "Own Flock",
      sourceNotes: "From main coop",
      eggAgeAtSetDays: 2,
      setDate: "2026-01-05",
      status: "complete" as const,
      eggsSet: 24,
      viableAtCandle: 20,
      intoLockdown: 18,
      hatched: 16,
      deadInShell: 2,
      culledWeak: 0,
      incTempF: "99.5",
      incHumidityPct: 50,
      lockdownHumidityPct: 70,
      notes: "Good hatch",
      pickupDateActual: "2026-01-27",
      outcomeNotes: "Strong chicks, all healthy",
      archiveSeasonYear: 2026,
      archivedAt: new Date("2026-01-28T00:00:00Z"),
    },
    {
      farmId: farm.id,
      state: "archived" as const,
      batchTrayId: "B-2026-002",
      speciesId: chicken.id,
      breedStrain: "Rhode Island Red",
      eggSource: "Own Flock",
      sourceNotes: null,
      eggAgeAtSetDays: 3,
      setDate: "2026-02-10",
      status: "complete" as const,
      eggsSet: 30,
      viableAtCandle: 26,
      intoLockdown: 24,
      hatched: 22,
      deadInShell: 2,
      culledWeak: 0,
      incTempF: "99.5",
      incHumidityPct: 50,
      lockdownHumidityPct: 70,
      notes: null,
      pickupDateActual: "2026-03-04",
      outcomeNotes: "Typo test: outcome notse",
      archiveSeasonYear: 2026,
      archivedAt: new Date("2026-03-05T00:00:00Z"),
    },
    {
      farmId: farm.id,
      state: "archived" as const,
      batchTrayId: "B-2026-003",
      speciesId: chicken.id,
      breedStrain: "Barred Rock",
      eggSource: "Local Purchase",
      sourceNotes: "Bought from neighbor",
      eggAgeAtSetDays: 5,
      setDate: "2026-03-01",
      status: "complete" as const,
      eggsSet: 18,
      viableAtCandle: 14,
      intoLockdown: 12,
      hatched: 10,
      deadInShell: 2,
      culledWeak: 0,
      incTempF: "99.5",
      incHumidityPct: 50,
      lockdownHumidityPct: 70,
      notes: null,
      pickupDateActual: "2026-03-23",
      outcomeNotes: "Average hatch",
      archiveSeasonYear: 2026,
      archivedAt: new Date("2026-03-24T00:00:00Z"),
    },
    {
      farmId: farm.id,
      state: "archived" as const,
      batchTrayId: "B-2026-004",
      speciesId: duck.id,
      breedStrain: "Pekin",
      eggSource: "Own Flock",
      sourceNotes: null,
      eggAgeAtSetDays: 1,
      setDate: "2026-04-01",
      status: "complete" as const,
      eggsSet: 20,
      viableAtCandle: 17,
      intoLockdown: 16,
      hatched: 14,
      deadInShell: 2,
      culledWeak: 0,
      incTempF: "99.5",
      incHumidityPct: 55,
      lockdownHumidityPct: 75,
      notes: null,
      pickupDateActual: "2026-05-01",
      outcomeNotes: "Good duck hatch",
      archiveSeasonYear: 2026,
      archivedAt: new Date("2026-05-02T00:00:00Z"),
    },
    {
      farmId: farm.id,
      state: "archived" as const,
      batchTrayId: "B-2026-005",
      speciesId: duck.id,
      breedStrain: "Pekin",
      eggSource: "Shipped",
      sourceNotes: "Shipped eggs, some cracked",
      eggAgeAtSetDays: 4,
      setDate: "2026-05-10",
      status: "complete" as const,
      eggsSet: 15,
      viableAtCandle: 10,
      intoLockdown: 9,
      hatched: 7,
      deadInShell: 2,
      culledWeak: 0,
      incTempF: "99.5",
      incHumidityPct: 55,
      lockdownHumidityPct: 75,
      notes: null,
      pickupDateActual: "2026-06-09",
      outcomeNotes: "Lower rate due to shipping",
      archiveSeasonYear: 2026,
      archivedAt: new Date("2026-06-10T00:00:00Z"),
    },
    {
      farmId: farm.id,
      state: "archived" as const,
      batchTrayId: "B-2025-090",
      speciesId: turkey.id,
      breedStrain: "Bronze",
      eggSource: "Own Flock",
      sourceNotes: null,
      eggAgeAtSetDays: 2,
      setDate: "2025-11-01",
      status: "complete" as const,
      eggsSet: 16,
      viableAtCandle: 12,
      intoLockdown: 11,
      hatched: 9,
      deadInShell: 2,
      culledWeak: 0,
      incTempF: "99.5",
      incHumidityPct: 50,
      lockdownHumidityPct: 70,
      notes: null,
      pickupDateActual: "2025-12-01",
      outcomeNotes: "Last year's batch (should not count toward YTD 2026)",
      archiveSeasonYear: 2025,
      archivedAt: new Date("2025-12-02T00:00:00Z"),
    },
  ];

  await db.insert(trays).values(archivedTrayRows);

  // Active (non-archived) trays for dashboard "active batches"/"lockdown" stats
  await db.insert(trays).values([
    {
      farmId: farm.id,
      state: "active" as const,
      batchTrayId: "B-2026-006",
      speciesId: chicken.id,
      breedStrain: "Rhode Island Red",
      eggSource: "Own Flock",
      eggAgeAtSetDays: 1,
      setDate: "2026-06-20",
      status: "active" as const,
      eggsSet: 24,
      viableAtCandle: null,
      intoLockdown: null,
      hatched: null,
      deadInShell: null,
      culledWeak: null,
      incTempF: "99.5",
      incHumidityPct: 50,
      lockdownHumidityPct: 70,
    },
    {
      farmId: farm.id,
      state: "active" as const,
      batchTrayId: "B-2026-007",
      speciesId: duck.id,
      breedStrain: "Pekin",
      eggSource: "Own Flock",
      eggAgeAtSetDays: 1,
      setDate: "2026-06-05",
      status: "lockdown" as const,
      eggsSet: 20,
      viableAtCandle: 18,
      intoLockdown: 17,
      hatched: null,
      deadInShell: null,
      culledWeak: null,
      incTempF: "99.5",
      incHumidityPct: 55,
      lockdownHumidityPct: 75,
    },
  ]);

  const totalSaleCents1 = 10 * 500; // 10 qty * $5.00
  const totalSaleCents2 = 5 * 1200; // 5 qty * $12.00

  await db.insert(sales).values([
    {
      farmId: farm.id,
      saleDate: "2026-02-01",
      buyerName: "Jane Buyer",
      buyerContact: "555-1234",
      speciesId: chicken.id,
      breedStrain: "Rhode Island Red",
      saleType: "day_old" as const,
      qty: 10,
      pricePerUnitCents: 500,
      totalSaleCents: totalSaleCents1,
      depositReceivedCents: totalSaleCents1,
      balanceDueCents: 0,
      paidInFull: true,
      paymentMethod: "cash" as const,
    },
    {
      farmId: farm.id,
      saleDate: "2026-05-15",
      buyerName: "Bob Buyer",
      buyerContact: "555-5678",
      speciesId: duck.id,
      breedStrain: "Pekin",
      saleType: "juvenile" as const,
      qty: 5,
      pricePerUnitCents: 1200,
      totalSaleCents: totalSaleCents2,
      depositReceivedCents: 2000,
      balanceDueCents: totalSaleCents2 - 2000,
      paidInFull: false,
      paymentMethod: "venmo" as const,
    },
    {
      farmId: farm.id,
      saleDate: "2025-12-15",
      buyerName: "Prior Year Buyer",
      buyerContact: null,
      speciesId: turkey.id,
      breedStrain: "Bronze",
      saleType: "adult" as const,
      qty: 2,
      pricePerUnitCents: 4000,
      totalSaleCents: 8000,
      depositReceivedCents: 8000,
      balanceDueCents: 0,
      paidInFull: true,
      paymentMethod: "cash" as const,
    },
  ]);

  console.log("Fixture data inserted successfully.");
  console.log("Login: fixture@example.com / password123");

  await client.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
