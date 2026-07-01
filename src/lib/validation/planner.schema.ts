import { z } from "zod";

const dateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected a YYYY-MM-DD date string");

export const plannerBlackoutSchema = z.object({
  name: z.string().min(1, "Name is required"),
  startDate: dateStringSchema,
  endDate: dateStringSchema,
  bufferDays: z.coerce.number().int().min(0).default(0),
});

export type PlannerBlackoutInput = z.infer<typeof plannerBlackoutSchema>;

export const plannerStreamSchema = z.object({
  name: z.string().min(1, "Name is required"),
  speciesId: z.string().uuid("Select a species"),
  breedStrain: z.string().optional().nullable(),
  firstSetDate: dateStringSchema,
  intervalDays: z.coerce.number().int().min(1),
  cycleCount: z.coerce.number().int().min(1).max(52).default(12),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export type PlannerStreamInput = z.infer<typeof plannerStreamSchema>;
