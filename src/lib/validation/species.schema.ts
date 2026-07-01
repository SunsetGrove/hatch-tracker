import { z } from "zod";

export const speciesSchema = z.object({
  name: z.string().min(1, "Species name is required"),
  hatchDays: z.coerce.number().int().min(1),
  candleDay: z.coerce.number().int().min(0),
  lockdownDay: z.coerce.number().int().min(0),
  pickupDay: z.coerce.number().int().min(1),
  forcedAirTempF: z.string().optional().nullable(),
  stillAirTempF: z.string().optional().nullable(),
  incHumidityPct: z.string().optional().nullable(),
  lockdownHumidityPct: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export type SpeciesInput = z.infer<typeof speciesSchema>;
/** Pre-coercion shape (day counts as strings) for typing the RHF form itself. */
export type SpeciesFormInput = z.input<typeof speciesSchema>;
