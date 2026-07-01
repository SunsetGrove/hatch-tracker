/**
 * Seeds the 10 GLOBAL species_ref rows (farmId = NULL, isSystemDefault =
 * true). Safe to run multiple times — skips rows that already exist by
 * name among the global set.
 *
 * Usage: pnpm db:seed  (requires DATABASE_URL to be set)
 */
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { isNull } from "drizzle-orm";

import { speciesRef } from "../src/server/db/schema";
import { GLOBAL_SPECIES_SEED } from "../src/lib/species-seed-data";

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL environment variable is required");
  }

  const client = postgres(process.env.DATABASE_URL);
  const db = drizzle(client);

  const names = GLOBAL_SPECIES_SEED.map((s) => s.name);

  const existing = await db
    .select({ name: speciesRef.name })
    .from(speciesRef)
    .where(isNull(speciesRef.farmId));

  const existingNames = new Set(
    existing
      .map((row) => row.name)
      .filter((name) => names.includes(name))
  );

  const toInsert = GLOBAL_SPECIES_SEED.filter(
    (species) => !existingNames.has(species.name)
  );

  if (toInsert.length === 0) {
    console.log("All global species_ref rows already seeded. Nothing to do.");
  } else {
    await db.insert(speciesRef).values(
      toInsert.map((species) => ({
        farmId: null,
        name: species.name,
        hatchDays: species.hatchDays,
        candleDay: species.candleDay,
        lockdownDay: species.lockdownDay,
        pickupDay: species.pickupDay,
        forcedAirTempF: species.forcedAirTempF,
        stillAirTempF: species.stillAirTempF,
        incHumidityPct: species.incHumidityPct,
        lockdownHumidityPct: species.lockdownHumidityPct,
        notes: species.notes,
        isSystemDefault: true,
      }))
    );
    console.log(`Seeded ${toInsert.length} global species_ref rows.`);
  }

  await client.end();
}

main().catch((error) => {
  console.error("Seed script failed:", error);
  process.exit(1);
});
