"use client";

import * as React from "react";
import { MoreHorizontal, Trash2 } from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoneyInput } from "@/components/sales/money-input";
import { PaidBadge } from "@/components/sales/paid-badge";
import { cn, formatCents } from "@/lib/utils";
import {
  balanceDueCents as calcBalanceDueCents,
  paidInFull as calcPaidInFull,
  totalSaleCents as calcTotalSaleCents,
} from "@/lib/calc/sales-calc";
import { SALE_TYPE_LABELS } from "@/lib/validation/sales.schema";
import type { SaleListItem } from "@/server/actions/sales";
import { updateSale, deleteSale } from "@/server/actions/sales";

interface SalesTableProps {
  sales: SaleListItem[];
}

/**
 * Desktop table with inline-editable Qty/Price/Deposit cells. Total/Balance/
 * Paid-in-Full recompute live client-side (mirroring sales-calc.ts) as you
 * type, then persist via server action on blur using the same functions as
 * the source of truth. Row background is tinted green when paid in full,
 * amber when there's an outstanding balance.
 */
function SalesTable({ sales }: SalesTableProps) {
  const [rows, setRows] = React.useState(sales);
  // Resync local rows when the server-fetched `sales` prop identity changes
  // (e.g. after revalidatePath refetches the list) — adjusted during render
  // per React's guidance, rather than via a state-setting useEffect.
  const [prevSales, setPrevSales] = React.useState(sales);
  if (sales !== prevSales) {
    setPrevSales(sales);
    setRows(sales);
  }

  function patchRow(
    id: string,
    patch: Partial<Pick<SaleListItem, "qty" | "pricePerUnitCents" | "depositReceivedCents">>
  ) {
    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const merged = { ...row, ...patch };
        const total = calcTotalSaleCents(merged.qty, merged.pricePerUnitCents);
        const balance = calcBalanceDueCents(total, merged.depositReceivedCents);
        return {
          ...merged,
          totalSaleCents: total,
          balanceDueCents: balance,
          paidInFull: calcPaidInFull(balance),
        };
      })
    );
  }

  async function persist(id: string, patch: Record<string, number>) {
    await updateSale(id, patch);
  }

  async function handleDelete(id: string) {
    setRows((prev) => prev.filter((r) => r.id !== id));
    await deleteSale(id);
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Sale Date</TableHead>
            <TableHead>Buyer</TableHead>
            <TableHead>Species / Breed</TableHead>
            <TableHead>Type</TableHead>
            <TableHead className="text-right">Qty</TableHead>
            <TableHead className="text-right">Price/Unit</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead className="text-right">Deposit</TableHead>
            <TableHead className="text-right">Balance</TableHead>
            <TableHead>Paid</TableHead>
            <TableHead>From Hatch</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={12} className="py-8 text-center text-muted-foreground">
                No sales yet. Click &ldquo;New Sale&rdquo; to log your first one.
              </TableCell>
            </TableRow>
          )}
          {rows.map((row) => (
            <TableRow
              key={row.id}
              className={cn(
                row.paidInFull
                  ? "bg-green-50/60 dark:bg-green-950/20"
                  : "bg-amber-50/60 dark:bg-amber-950/20"
              )}
            >
              <TableCell>{row.saleDate}</TableCell>
              <TableCell className="max-w-40 truncate font-medium" title={row.buyerName}>
                {row.buyerName}
              </TableCell>
              <TableCell className="max-w-36 truncate">
                {row.speciesName ?? "-"}
                {row.breedStrain ? ` / ${row.breedStrain}` : ""}
              </TableCell>
              <TableCell>{SALE_TYPE_LABELS[row.saleType]}</TableCell>
              <TableCell className="text-right">
                <Input
                  type="number"
                  min={1}
                  className="w-16 text-right"
                  value={row.qty}
                  onChange={(e) => {
                    const qty = Number.parseInt(e.target.value, 10) || 0;
                    patchRow(row.id, { qty });
                  }}
                  onBlur={(e) => {
                    const qty = Number.parseInt(e.target.value, 10) || 0;
                    persist(row.id, { qty });
                  }}
                />
              </TableCell>
              <TableCell className="text-right">
                <MoneyInput
                  className="w-24 ml-auto"
                  valueCents={row.pricePerUnitCents}
                  onValueCentsChange={(cents) =>
                    patchRow(row.id, { pricePerUnitCents: cents })
                  }
                  onBlur={() => persist(row.id, { pricePerUnitCents: row.pricePerUnitCents })}
                />
              </TableCell>
              <TableCell className="text-right font-medium tabular-nums">
                {formatCents(row.totalSaleCents)}
              </TableCell>
              <TableCell className="text-right">
                <MoneyInput
                  className="w-24 ml-auto"
                  valueCents={row.depositReceivedCents}
                  onValueCentsChange={(cents) =>
                    patchRow(row.id, { depositReceivedCents: cents })
                  }
                  onBlur={() =>
                    persist(row.id, { depositReceivedCents: row.depositReceivedCents })
                  }
                />
              </TableCell>
              <TableCell className="text-right font-medium tabular-nums">
                {formatCents(row.balanceDueCents)}
              </TableCell>
              <TableCell>
                <PaidBadge paidInFull={row.paidInFull} />
              </TableCell>
              <TableCell className="max-w-32 truncate text-sm text-muted-foreground">
                {row.fromHatchBatchTrayId ?? row.fromHatchLabel ?? "-"}
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      aria-label={`Actions for sale to ${row.buyerName}`}
                    >
                      <MoreHorizontal className="size-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => handleDelete(row.id)}
                    >
                      <Trash2 className="size-4" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export { SalesTable };
