import { z } from "zod";

const dateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected a YYYY-MM-DD date string");

export const saleTypeSchema = z.enum([
  "hatching_eggs",
  "day_old",
  "started",
  "juvenile",
  "adult",
  "breeding_pair_trio",
]);

export const paymentMethodSchema = z.enum([
  "cash",
  "venmo",
  "paypal",
  "square",
  "zelle",
  "check",
  "other",
]);

export const saleSchema = z.object({
  saleDate: dateStringSchema,
  buyerName: z.string().min(1, "Buyer name is required"),
  buyerContact: z.string().optional().nullable(),
  buyerNotes: z.string().optional().nullable(),
  speciesId: z.string().uuid().optional().nullable(),
  breedStrain: z.string().optional().nullable(),
  saleType: saleTypeSchema,
  qty: z.coerce.number().int().min(1, "Quantity must be at least 1"),
  pricePerUnitCents: z.coerce.number().int().min(0),
  depositReceivedCents: z.coerce.number().int().min(0).default(0),
  paymentMethod: paymentMethodSchema.optional().nullable(),
  fromHatchTrayId: z.string().uuid().optional().nullable(),
  fromHatchLabel: z.string().optional().nullable(),
  salePickupDate: dateStringSchema.optional().nullable(),
});

export type SaleInput = z.infer<typeof saleSchema>;

/**
 * Partial update schema for inline-editable cells (qty / price / deposit /
 * etc. edited one field at a time in the desktop table). All fields
 * optional; at least one should be provided by callers.
 */
export const saleUpdateSchema = saleSchema.partial();

export type SaleUpdateInput = z.infer<typeof saleUpdateSchema>;

export const SALE_TYPE_LABELS: Record<z.infer<typeof saleTypeSchema>, string> = {
  hatching_eggs: "Hatching Eggs",
  day_old: "Day-Old",
  started: "Started (1-3 wk)",
  juvenile: "Juvenile",
  adult: "Adult",
  breeding_pair_trio: "Breeding Pair/Trio",
};

export const PAYMENT_METHOD_LABELS: Record<
  z.infer<typeof paymentMethodSchema>,
  string
> = {
  cash: "Cash",
  venmo: "Venmo",
  paypal: "PayPal",
  square: "Square",
  zelle: "Zelle",
  check: "Check",
  other: "Other",
};
