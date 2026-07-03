"use client";

import { SalesTable } from "@/components/sales/sales-table";
import { SalesCards } from "@/components/sales/sales-cards";
import type { SaleListItem } from "@/server/actions/sales";
import type { SaleFormSpeciesOption } from "@/components/sales/sale-form";

interface SalesLogProps {
  sales: SaleListItem[];
  species: SaleFormSpeciesOption[];
}

/**
 * Renders the same server-fetched sales data through two layouts: a dense
 * inline-editable table on desktop (lg:+) and a card-per-sale list on
 * mobile. Both read the same data — one query, two render paths.
 */
function SalesLog({ sales, species }: SalesLogProps) {
  return (
    <>
      <div className="hidden lg:block">
        <SalesTable sales={sales} />
      </div>
      <div className="lg:hidden">
        <SalesCards sales={sales} species={species} />
      </div>
    </>
  );
}

export { SalesLog };
