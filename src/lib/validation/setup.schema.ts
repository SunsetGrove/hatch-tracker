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

export const eggSourceSchema = z.object({
  label: z.string().min(1, "Label is required"),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export type EggSourceInput = z.infer<typeof eggSourceSchema>;
