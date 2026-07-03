"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { z } from "zod";

import { saleSchema, type SaleInput } from "@/lib/validation/sales.schema";
import {
  balanceDueCents as calcBalanceDueCents,
  paidInFull as calcPaidInFull,
  totalSaleCents as calcTotalSaleCents,
} from "@/lib/calc/sales-calc";
import { formatCents } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { MoneyInput } from "@/components/sales/money-input";
import { TrayCombobox, type TrayComboboxValue } from "@/components/sales/tray-combobox";
import { PaidBadge } from "@/components/sales/paid-badge";
import {
  SALE_TYPE_LABELS,
  PAYMENT_METHOD_LABELS,
} from "@/lib/validation/sales.schema";

export interface SaleFormSpeciesOption {
  id: string;
  name: string;
}

export interface SaleFormProps {
  species: SaleFormSpeciesOption[];
  defaultValues?: Partial<SaleInput>;
  /** Display label for a pre-linked From Hatch tray (edit mode). */
  initialLinkedTrayLabel?: string | null;
  onSubmit: (values: SaleInput) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}

function toDateOrUndefined(value?: string | null) {
  if (!value) return undefined;
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toDateString(date: Date | undefined): string | undefined {
  if (!date) return undefined;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Shared New/Edit Sale form. Rendered inside a Dialog on desktop and a
 * Sheet on mobile by the caller. Mirrors the sales-calc.ts math client-side
 * for instant Total/Balance/Paid-in-Full feedback as qty/price/deposit
 * change; the server action recomputes the same values as the source of
 * truth on submit.
 */
// react-hook-form drives the *pre-coercion* shape (the schema uses
// z.coerce.number() so raw string/number inputs from any control are
// accepted); zodResolver then coerces + validates into the true SaleInput
// on submit.
type SaleFormValues = z.input<typeof saleSchema>;

function SaleForm({
  species,
  defaultValues,
  initialLinkedTrayLabel,
  onSubmit,
  onCancel,
  submitLabel = "Save Sale",
}: SaleFormProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<SaleFormValues, unknown, SaleInput>({
    resolver: zodResolver(saleSchema),
    defaultValues: {
      saleDate: new Date().toISOString().slice(0, 10),
      buyerName: "",
      buyerContact: "",
      buyerNotes: "",
      speciesId: null,
      breedStrain: "",
      saleType: "day_old",
      qty: 1,
      pricePerUnitCents: 0,
      depositReceivedCents: 0,
      paymentMethod: null,
      fromHatchTrayId: null,
      fromHatchLabel: "",
      salePickupDate: null,
      ...defaultValues,
    },
  });

  const qty = Number(form.watch("qty")) || 0;
  const pricePerUnitCents = Number(form.watch("pricePerUnitCents")) || 0;
  const depositReceivedCents = Number(form.watch("depositReceivedCents")) || 0;

  const total = calcTotalSaleCents(qty, pricePerUnitCents);
  const balance = calcBalanceDueCents(total, depositReceivedCents);
  const isPaid = calcPaidInFull(balance);

  async function handleSubmit(values: SaleInput) {
    setIsSubmitting(true);
    try {
      await onSubmit(values);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="saleDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sale Date</FormLabel>
                <FormControl>
                  <DatePicker
                    value={toDateOrUndefined(field.value)}
                    onChange={(d) => field.onChange(toDateString(d))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="salePickupDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sale / Pickup Date</FormLabel>
                <FormControl>
                  <DatePicker
                    value={toDateOrUndefined(field.value)}
                    onChange={(d) => field.onChange(toDateString(d) ?? null)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="buyerName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Buyer Name</FormLabel>
                <FormControl>
                  <Input placeholder="Jane Doe" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="buyerContact"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contact</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Phone / email / venmo"
                    {...field}
                    value={field.value ?? ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="buyerNotes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Buyer Notes</FormLabel>
              <FormControl>
                <Textarea rows={2} {...field} value={field.value ?? ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="speciesId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Species</FormLabel>
                <Select
                  onValueChange={(v) => field.onChange(v)}
                  value={field.value ?? undefined}
                >
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select species" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {species.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="breedStrain"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Breed / Strain</FormLabel>
                <FormControl>
                  <Input {...field} value={field.value ?? ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="saleType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sale Type</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.entries(SALE_TYPE_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="paymentMethod"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Payment Method</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value ?? undefined}
                >
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select method" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.entries(PAYMENT_METHOD_LABELS).map(
                      ([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <FormField
            control={form.control}
            name="qty"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Qty</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={1}
                    step={1}
                    name={field.name}
                    ref={field.ref}
                    onBlur={field.onBlur}
                    value={(field.value as number | undefined) ?? ""}
                    onChange={(e) => field.onChange(e.target.valueAsNumber)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="pricePerUnitCents"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Price Per Unit</FormLabel>
                <FormControl>
                  <MoneyInput
                    valueCents={(field.value as number | undefined) ?? 0}
                    onValueCentsChange={field.onChange}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="depositReceivedCents"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Deposit Received</FormLabel>
                <FormControl>
                  <MoneyInput
                    valueCents={(field.value as number | undefined) ?? 0}
                    onValueCentsChange={field.onChange}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-3 gap-4 rounded-lg border bg-muted/40 p-3 text-sm">
          <div>
            <p className="text-muted-foreground">Total Sale</p>
            <p className="font-semibold tabular-nums">{formatCents(total)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Balance Due</p>
            <p className="font-semibold tabular-nums">{formatCents(balance)}</p>
          </div>
          <div className="flex flex-col justify-between">
            <p className="text-muted-foreground">Paid in Full?</p>
            <PaidBadge paidInFull={isPaid} className="w-fit" />
          </div>
        </div>

        <FormField
          control={form.control}
          name="fromHatchTrayId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>From Hatch</FormLabel>
              <FormControl>
                <TrayCombobox
                  value={{
                    trayId: field.value ?? null,
                    label: form.watch("fromHatchLabel") ?? null,
                  }}
                  initialLinkedLabel={initialLinkedTrayLabel}
                  onChange={(v: TrayComboboxValue) => {
                    field.onChange(v.trayId);
                    form.setValue("fromHatchLabel", v.label);
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2 pt-2">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : submitLabel}
          </Button>
        </div>
      </form>
    </Form>
  );
}

export { SaleForm };
