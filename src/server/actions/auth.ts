"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

import { db } from "@/server/db";
import { users, farms, farmEggSources } from "@/server/db/schema";
import { registerSchema, type RegisterInput } from "@/lib/validation/auth.schema";
import { DEFAULT_EGG_SOURCES, FARM_DEFAULTS } from "@/lib/species-seed-data";

export interface RegisterResult {
  success: boolean;
  error?: string;
}

/**
 * Registers a new user and, per the plan's "1 user -> 1 farm for v1" model,
 * transactionally creates their farm and seeds its default egg-source list.
 * Does not sign the user in itself — callers should follow up with a
 * `signIn("credentials", ...)` call using the same email/password.
 */
export async function registerUser(
  input: RegisterInput
): Promise<RegisterResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.data
        ? "Invalid input"
        : parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const email = parsed.data.email.toLowerCase().trim();
  const { password, farmName } = parsed.data;

  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing) {
    return { success: false, error: "An account with this email already exists" };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const seasonYear = new Date().getFullYear();

  await db.transaction(async (tx) => {
    const [user] = await tx
      .insert(users)
      .values({ email, passwordHash })
      .returning({ id: users.id });

    const [farm] = await tx
      .insert(farms)
      .values({
        ownerUserId: user.id,
        name: farmName,
        seasonYear,
        ...FARM_DEFAULTS,
      })
      .returning({ id: farms.id });

    await tx.insert(farmEggSources).values(
      DEFAULT_EGG_SOURCES.map((label, index) => ({
        farmId: farm.id,
        label,
        sortOrder: index,
      }))
    );
  });

  return { success: true };
}
