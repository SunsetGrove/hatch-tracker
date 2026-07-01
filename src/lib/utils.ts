import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Formats integer cents as a USD currency string, e.g. 12345 -> "$123.45". Returns "-" for null/undefined. */
export function formatCents(cents: number | null | undefined): string {
  if (cents == null) return "-";
  return (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

/** Converts a dollars-and-cents string (e.g. "12.3", "12") into integer cents. Returns 0 for empty/invalid input. */
export function dollarsToCents(dollars: string): number {
  const value = Number.parseFloat(dollars);
  if (Number.isNaN(value)) return 0;
  return Math.round(value * 100);
}

/** Converts integer cents to a plain decimal-dollars string for editing in a text input, e.g. 12345 -> "123.45". */
export function centsToDollarsInput(cents: number): string {
  return (cents / 100).toFixed(2);
}

/** Formats a fraction (0..1) as a percentage string, or "-" when null (divide-by-zero). */
export function formatPct(value: number | null | undefined, digits = 1): string {
  if (value == null) return "-";
  return `${(value * 100).toFixed(digits)}%`;
}

/** Formats a "YYYY-MM-DD" date string as a short human-readable date, e.g. "Jan 5, 2026". */
export function formatDateDisplay(dateStr: string | null | undefined): string {
  if (!dateStr) return "-";
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
