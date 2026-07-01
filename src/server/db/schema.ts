import {
  pgTable,
  uuid,
  text,
  integer,
  date,
  timestamp,
  boolean,
  pgEnum,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

export const trayStateEnum = pgEnum("tray_state", ["active", "archived"]);
export const trayStatusEnum = pgEnum("tray_status", [
  "active",
  "lockdown",
  "complete",
]);
export const saleTypeEnum = pgEnum("sale_type", [
  "hatching_eggs",
  "day_old",
  "started",
  "juvenile",
  "adult",
  "breeding_pair_trio",
]);
export const paymentMethodEnum = pgEnum("payment_method", [
  "cash",
  "venmo",
  "paypal",
  "square",
  "zelle",
  "check",
  "other",
]);

// ---------------------------------------------------------------------------
// users
// ---------------------------------------------------------------------------

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ---------------------------------------------------------------------------
// farms
// ---------------------------------------------------------------------------

export const farms = pgTable("farms", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerUserId: uuid("owner_user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  seasonYear: integer("season_year").notNull(),
  ownerContact: text("owner_contact"),
  notesTagline: text("notes_tagline"),
  incTempDefault: text("inc_temp_default").notNull().default("99.5"),
  incHumidityDefault: integer("inc_humidity_default").notNull().default(50),
  lockdownHumidityDefault: integer("lockdown_humidity_default")
    .notNull()
    .default(70),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ---------------------------------------------------------------------------
// farm_egg_sources
// ---------------------------------------------------------------------------

export const farmEggSources = pgTable(
  "farm_egg_sources",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    farmId: uuid("farm_id")
      .notNull()
      .references(() => farms.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [index("farm_egg_sources_farm_id_idx").on(table.farmId)]
);

// ---------------------------------------------------------------------------
// species_ref (global rows have farmId = NULL)
// ---------------------------------------------------------------------------

export const speciesRef = pgTable(
  "species_ref",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    farmId: uuid("farm_id").references(() => farms.id, {
      onDelete: "cascade",
    }),
    name: text("name").notNull(),
    hatchDays: integer("hatch_days").notNull(),
    candleDay: integer("candle_day").notNull(),
    lockdownDay: integer("lockdown_day").notNull(),
    pickupDay: integer("pickup_day").notNull(),
    forcedAirTempF: text("forced_air_temp_f"),
    stillAirTempF: text("still_air_temp_f"),
    incHumidityPct: text("inc_humidity_pct"),
    lockdownHumidityPct: text("lockdown_humidity_pct"),
    notes: text("notes"),
    isSystemDefault: boolean("is_system_default").notNull().default(false),
  },
  (table) => [index("species_ref_farm_id_idx").on(table.farmId)]
);

// ---------------------------------------------------------------------------
// trays (active + archived, single table with `state` discriminator)
// ---------------------------------------------------------------------------

export const trays = pgTable(
  "trays",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    farmId: uuid("farm_id")
      .notNull()
      .references(() => farms.id, { onDelete: "cascade" }),
    state: trayStateEnum("state").notNull().default("active"),
    batchTrayId: text("batch_tray_id").notNull(),
    speciesId: uuid("species_id")
      .notNull()
      .references(() => speciesRef.id, { onDelete: "restrict" }),
    breedStrain: text("breed_strain"),
    eggSource: text("egg_source"),
    sourceNotes: text("source_notes"),
    eggAgeAtSetDays: integer("egg_age_at_set_days"),
    setDate: date("set_date", { mode: "string" }).notNull(),
    status: trayStatusEnum("status").notNull().default("active"),
    eggsSet: integer("eggs_set").notNull().default(0),
    viableAtCandle: integer("viable_at_candle"),
    intoLockdown: integer("into_lockdown"),
    hatched: integer("hatched"),
    deadInShell: integer("dead_in_shell"),
    culledWeak: integer("culled_weak"),
    incTempF: text("inc_temp_f"),
    incHumidityPct: integer("inc_humidity_pct"),
    lockdownHumidityPct: integer("lockdown_humidity_pct"),
    notes: text("notes"),
    // Archive-only nullable fields
    pickupDateActual: date("pickup_date_actual", { mode: "string" }),
    outcomeNotes: text("outcome_notes"),
    archiveSeasonYear: integer("archive_season_year"),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("trays_farm_id_state_idx").on(table.farmId, table.state),
    index("trays_farm_id_status_idx").on(table.farmId, table.status),
  ]
);

// ---------------------------------------------------------------------------
// sales
// ---------------------------------------------------------------------------

export const sales = pgTable(
  "sales",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    farmId: uuid("farm_id")
      .notNull()
      .references(() => farms.id, { onDelete: "cascade" }),
    saleDate: date("sale_date", { mode: "string" }).notNull(),
    buyerName: text("buyer_name").notNull(),
    buyerContact: text("buyer_contact"),
    buyerNotes: text("buyer_notes"),
    speciesId: uuid("species_id").references(() => speciesRef.id, {
      onDelete: "set null",
    }),
    breedStrain: text("breed_strain"),
    saleType: saleTypeEnum("sale_type").notNull(),
    qty: integer("qty").notNull(),
    pricePerUnitCents: integer("price_per_unit_cents").notNull(),
    totalSaleCents: integer("total_sale_cents").notNull(),
    depositReceivedCents: integer("deposit_received_cents")
      .notNull()
      .default(0),
    balanceDueCents: integer("balance_due_cents").notNull(),
    paidInFull: boolean("paid_in_full").notNull().default(false),
    paymentMethod: paymentMethodEnum("payment_method"),
    fromHatchTrayId: uuid("from_hatch_tray_id").references(() => trays.id, {
      onDelete: "set null",
    }),
    fromHatchLabel: text("from_hatch_label"),
    salePickupDate: date("sale_pickup_date", { mode: "string" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("sales_farm_id_sale_date_idx").on(table.farmId, table.saleDate)]
);

// ---------------------------------------------------------------------------
// planner_blackouts
// ---------------------------------------------------------------------------

export const plannerBlackouts = pgTable(
  "planner_blackouts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    farmId: uuid("farm_id")
      .notNull()
      .references(() => farms.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    startDate: date("start_date", { mode: "string" }).notNull(),
    endDate: date("end_date", { mode: "string" }).notNull(),
    bufferDays: integer("buffer_days").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("planner_blackouts_farm_id_idx").on(table.farmId)]
);

// ---------------------------------------------------------------------------
// planner_streams (cycles derived at read-time, not persisted)
// ---------------------------------------------------------------------------

export const plannerStreams = pgTable(
  "planner_streams",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    farmId: uuid("farm_id")
      .notNull()
      .references(() => farms.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    speciesId: uuid("species_id")
      .notNull()
      .references(() => speciesRef.id, { onDelete: "restrict" }),
    breedStrain: text("breed_strain"),
    firstSetDate: date("first_set_date", { mode: "string" }).notNull(),
    intervalDays: integer("interval_days").notNull(),
    cycleCount: integer("cycle_count").notNull().default(12),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("planner_streams_farm_id_idx").on(table.farmId)]
);

// ---------------------------------------------------------------------------
// Relations
// ---------------------------------------------------------------------------

export const usersRelations = relations(users, ({ many }) => ({
  farms: many(farms),
}));

export const farmsRelations = relations(farms, ({ one, many }) => ({
  owner: one(users, {
    fields: [farms.ownerUserId],
    references: [users.id],
  }),
  eggSources: many(farmEggSources),
  speciesRef: many(speciesRef),
  trays: many(trays),
  sales: many(sales),
  blackouts: many(plannerBlackouts),
  streams: many(plannerStreams),
}));

export const farmEggSourcesRelations = relations(farmEggSources, ({ one }) => ({
  farm: one(farms, {
    fields: [farmEggSources.farmId],
    references: [farms.id],
  }),
}));

export const speciesRefRelations = relations(speciesRef, ({ one, many }) => ({
  farm: one(farms, {
    fields: [speciesRef.farmId],
    references: [farms.id],
  }),
  trays: many(trays),
  sales: many(sales),
  streams: many(plannerStreams),
}));

export const traysRelations = relations(trays, ({ one, many }) => ({
  farm: one(farms, {
    fields: [trays.farmId],
    references: [farms.id],
  }),
  species: one(speciesRef, {
    fields: [trays.speciesId],
    references: [speciesRef.id],
  }),
  sales: many(sales),
}));

export const salesRelations = relations(sales, ({ one }) => ({
  farm: one(farms, {
    fields: [sales.farmId],
    references: [farms.id],
  }),
  species: one(speciesRef, {
    fields: [sales.speciesId],
    references: [speciesRef.id],
  }),
  fromHatchTray: one(trays, {
    fields: [sales.fromHatchTrayId],
    references: [trays.id],
  }),
}));

export const plannerBlackoutsRelations = relations(
  plannerBlackouts,
  ({ one }) => ({
    farm: one(farms, {
      fields: [plannerBlackouts.farmId],
      references: [farms.id],
    }),
  })
);

export const plannerStreamsRelations = relations(
  plannerStreams,
  ({ one }) => ({
    farm: one(farms, {
      fields: [plannerStreams.farmId],
      references: [farms.id],
    }),
    species: one(speciesRef, {
      fields: [plannerStreams.speciesId],
      references: [speciesRef.id],
    }),
  })
);

// ---------------------------------------------------------------------------
// Inferred types
// ---------------------------------------------------------------------------

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Farm = typeof farms.$inferSelect;
export type NewFarm = typeof farms.$inferInsert;
export type FarmEggSource = typeof farmEggSources.$inferSelect;
export type NewFarmEggSource = typeof farmEggSources.$inferInsert;
export type SpeciesRef = typeof speciesRef.$inferSelect;
export type NewSpeciesRef = typeof speciesRef.$inferInsert;
export type Tray = typeof trays.$inferSelect;
export type NewTray = typeof trays.$inferInsert;
export type Sale = typeof sales.$inferSelect;
export type NewSale = typeof sales.$inferInsert;
export type PlannerBlackout = typeof plannerBlackouts.$inferSelect;
export type NewPlannerBlackout = typeof plannerBlackouts.$inferInsert;
export type PlannerStream = typeof plannerStreams.$inferSelect;
export type NewPlannerStream = typeof plannerStreams.$inferInsert;
