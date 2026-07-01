/**
 * Shared domain types re-exported from the Drizzle schema for convenience
 * (`import type { Tray, Sale } from "@/types"` instead of reaching into
 * `@/server/db/schema` from client-safe code). Keep this file free of any
 * server-only imports (no `db` instance, no node-only modules) so it can be
 * safely imported from client components.
 */
export type {
  User,
  NewUser,
  Farm,
  NewFarm,
  FarmEggSource,
  NewFarmEggSource,
  SpeciesRef,
  NewSpeciesRef,
  Tray,
  NewTray,
  Sale,
  NewSale,
  PlannerBlackout,
  NewPlannerBlackout,
  PlannerStream,
  NewPlannerStream,
} from "@/server/db/schema";
