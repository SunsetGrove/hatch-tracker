"use client";

import * as React from "react";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { PaidBadge } from "@/components/sales/paid-badge";
import { cn, formatCents } from "@/lib/utils";
import { SALE_TYPE_LABELS } from "@/lib/validation/sales.schema";
import type { SaleListItem } from "@/server/actions/sales";
import { EditSaleSheet } from "@/components/sales/edit-sale-sheet";
import type { SaleFormSpeciesOption } from "@/components/sales/sale-form";

interface SalesCardsProps {
  sales: SaleListItem[];
  species: SaleFormSpeciesOption[];
}

/**
 * Mobile card-per-sale list: Buyer Name + Species/Breed as header, a
 * compact 3-line summary (Qty x Price = Total, Balance Due, Paid badge),
 * tap to expand a full edit form in a Sheet.
 */
function SalesCards({ sales, species }: SalesCardsProps) {
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const editingSale = sales.find((s) => s.id === editingId) ?? null;

  if (sales.length === 0) {
    return (
      <p className="py-8 text-center text-muted-foreground">
        No sales yet. Tap &ldquo;New Sale&rdquo; to log your first one.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {sales.map((sale) => (
        <Card
          key={sale.id}
          role="button"
          tabIndex={0}
          onClick={() => setEditingId(sale.id)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") setEditingId(sale.id);
          }}
          className={cn(
            "gap-3 py-4 cursor-pointer transition-colors",
            sale.paidInFull
              ? "bg-green-50/60 dark:bg-green-950/20"
              : "bg-amber-50/60 dark:bg-amber-950/20"
          )}
        >
          <CardHeader className="px-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-semibold">{sale.buyerName}</p>
                <p className="truncate text-sm text-muted-foreground">
                  {sale.speciesName ?? "-"}
                  {sale.breedStrain ? ` / ${sale.breedStrain}` : ""} &middot;{" "}
                  {SALE_TYPE_LABELS[sale.saleType]}
                </p>
              </div>
              <PaidBadge paidInFull={sale.paidInFull} className="shrink-0" />
            </div>
          </CardHeader>
          <CardContent className="px-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {sale.qty} &times; {formatCents(sale.pricePerUnitCents)}
              </span>
              <span className="font-medium tabular-nums">
                {formatCents(sale.totalSaleCents)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Balance Due</span>
              <span
                className={cn(
                  "font-medium tabular-nums",
                  sale.balanceDueCents > 0 && "text-amber-700 dark:text-amber-500"
                )}
              >
                {formatCents(sale.balanceDueCents)}
              </span>
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {sale.saleDate}
              {sale.fromHatchBatchTrayId || sale.fromHatchLabel
                ? ` · From: ${sale.fromHatchBatchTrayId ?? sale.fromHatchLabel}`
                : ""}
            </div>
          </CardContent>
        </Card>
      ))}

      <EditSaleSheet
        sale={editingSale}
        species={species}
        open={editingId !== null}
        onOpenChange={(open) => {
          if (!open) setEditingId(null);
        }}
      />
    </div>
  );
}

export { SalesCards };
