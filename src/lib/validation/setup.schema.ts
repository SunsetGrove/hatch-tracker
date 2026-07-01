import { z } from "zod";

export const farmSettingsSchema = z.object({
  name: z.string().min(1, "Farm name is required"),
  seasonYear: z.coerce.number().int().min(2000).max(2100),
  ownerContact: z.string().optional().nullable(),
  notesTagline: z.string().optional().nullable(),
  incTempDefault: z.string().min(1, "Default incubation temp is required"),
  incHumidityDefault: z.coerce.number().int().min(0).max(100),
  lockdownHumidityDefault: z.coerce.number().int().min(0).max(100),
});

export type FarmSettingsInput = z.infer<typeof farmSettingsSchema>;
/** Pre-coercion shape (numbers as strings) for typing the RHF form itself. */
export type FarmSettingsFormInput = z.input<typeof farmSettingsSchema>;

export const eggSourceSchema = z.object({
  label: z.string().min(1, "Label is required"),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export type EggSourceInput = z.infer<typeof eggSourceSchema>;

/**
 * Whole-list replace payload used by the /setup screen's editable egg-source
 * list (add/remove/reorder client-side, then persist the full ordered list
 * of labels in one server action call).
 */
export const eggSourceListSchema = z.object({
  eggSources: z
    .array(z.string().min(1, "Label cannot be empty"))
    .max(50, "Too many egg sources"),
});

export type EggSourceListInput = z.infer<typeof eggSourceListSchema>;
