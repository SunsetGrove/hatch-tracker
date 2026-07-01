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

export const archiveTraySchema = z.object({
  pickupDateActual: dateStringSchema.optional().nullable(),
  outcomeNotes: z.string().optional().nullable(),
  archiveSeasonYear: z.coerce.number().int().min(2000).max(2100).optional().nullable(),
});

export type ArchiveTrayInput = z.infer<typeof archiveTraySchema>;
