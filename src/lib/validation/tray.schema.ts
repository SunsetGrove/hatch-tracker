import { z } from "zod";

const dateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected a YYYY-MM-DD date string");

export const trayStatusSchema = z.enum(["active", "lockdown", "complete"]);
export const trayStateSchema = z.enum(["active", "archived"]);

export const traySchema = z.object({
  batchTrayId: z.string().min(1, "Tray/Batch ID is required"),
  speciesId: z.string().uuid("Select a species"),
  breedStrain: z.string().optional().nullable(),
  eggSource: z.string().optional().nullable(),
  sourceNotes: z.string().optional().nullable(),
  eggAgeAtSetDays: z.coerce.number().int().min(0).optional().nullable(),
  setDate: dateStringSchema,
  status: trayStatusSchema.default("active"),
  eggsSet: z.coerce.number().int().min(0).default(0),
  viableAtCandle: z.coerce.number().int().min(0).optional().nullable(),
  intoLockdown: z.coerce.number().int().min(0).optional().nullable(),
  hatched: z.coerce.number().int().min(0).optional().nullable(),
  deadInShell: z.coerce.number().int().min(0).optional().nullable(),
  culledWeak: z.coerce.number().int().min(0).optional().nullable(),
  incTempF: z.string().optional().nullable(),
  incHumidityPct: z.coerce.number().int().min(0).max(100).optional().nullable(),
  lockdownHumidityPct: z.coerce
    .number()
    .int()
    .min(0)
    .max(100)
    .optional()
    .nullable(),
  notes: z.string().optional().nullable(),
});

export type TrayInput = z.infer<typeof traySchema>;
/** Pre-coercion shape (numbers as strings) for typing the RHF "New Tray" form. */
export type TrayFormInput = z.input<typeof traySchema>;

export const archiveTraySchema = z.object({
  pickupDateActual: dateStringSchema.optional().nullable(),
  outcomeNotes: z.string().optional().nullable(),
  archiveSeasonYear: z.coerce.number().int().min(2000).max(2100).optional().nullable(),
});

export type ArchiveTrayInput = z.infer<typeof archiveTraySchema>;
export type ArchiveTrayFormInput = z.input<typeof archiveTraySchema>;

/**
 * Single-field inline-edit patch used by the /trays desktop table's
 * click-to-edit cells (funnel counts, Set Date, Status). Each editable
 * field gets its own coercion/validation rule; unknown keys are rejected.
 */
export const trayFieldPatchSchema = z.object({
  field: z.enum([
    "batchTrayId",
    "speciesId",
    "breedStrain",
    "eggSource",
    "sourceNotes",
    "eggAgeAtSetDays",
    "setDate",
    "status",
    "eggsSet",
    "viableAtCandle",
    "intoLockdown",
    "hatched",
    "deadInShell",
    "culledWeak",
    "incTempF",
    "incHumidityPct",
    "lockdownHumidityPct",
    "notes",
  ]),
  value: z.union([z.string(), z.number(), z.null()]),
});

export type TrayFieldPatchInput = z.infer<typeof trayFieldPatchSchema>;

/**
 * Full edit-form schema for an archived tray: the same core tray fields as
 * an active tray (Phase B's `traySchema`, minus `status` — archived trays
 * are always operationally complete) plus the archive-only fields above.
 * Used by the `/archive` correction dialog/sheet (fix a typo in Outcome
 * Notes or funnel counts after the fact).
 */
export const archivedTrayEditSchema = traySchema
  .omit({ status: true })
  .merge(archiveTraySchema);

export type ArchivedTrayEditInput = z.infer<typeof archivedTrayEditSchema>;
