import { redirect } from "next/navigation";

import { auth } from "@/server/auth";

/**
 * Returns the current session's farmId, or `null` if there is no
 * authenticated session. Use this in places that can gracefully render an
 * empty/unauthenticated state (e.g. optional UI).
 */
export async function getCurrentFarmId(): Promise<string | null> {
  const session = await auth();
  return session?.user?.farmId ?? null;
}

/**
 * Same as `getCurrentFarmId`, but redirects to /login when there is no
 * session or the session has no farmId (should not normally happen post
 * registration, but guards against a stale/corrupt JWT). Use this at the
 * top of server actions and pages under the (app) route group.
 */
export async function requireFarmId(): Promise<string> {
  const session = await auth();
  const farmId = session?.user?.farmId;
  if (!session || !farmId) {
    redirect("/login");
  }
  return farmId;
}

/** Returns the full session, or null. Convenience re-export for pages that need more than farmId (e.g. the user's email). */
export async function getCurrentSession() {
  return auth();
}
