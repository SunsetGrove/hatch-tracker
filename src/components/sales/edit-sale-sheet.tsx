"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { SaleForm, type SaleFormSpeciesOption } from "@/components/sales/sale-form";
import { updateSale } from "@/server/actions/sales";
import type { SaleInput } from "@/lib/validation/sales.schema";
import type { SaleListItem } from "@/server/actions/sales";

interface EditSaleSheetProps {
  sale: SaleListItem | null;
  species: SaleFormSpeciesOption[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Mobile "tap to expand" edit form for a single sale, rendered in a Sheet.
 * Reuses the same SaleForm as the New Sale flow (single source of truth for
 * fields + live-computed preview), just pre-filled and wired to updateSale.
 */
function EditSaleSheet({ sale, species, open, onOpenChange }: EditSaleSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[90vh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Edit Sale</SheetTitle>
          <SheetDescription>
            Update this sale&apos;s details. Totals recompute automatically.
          </SheetDescription>
        </SheetHeader>
        {sale && (
          <div className="px-4 pb-4">
            <SaleForm
              species={species}
              defaultValues={{
                saleDate: sale.saleDate,
                buyerName: sale.buyerName,
                buyerContact: sale.buyerContact,
                buyerNotes: sale.buyerNotes,
                speciesId: sale.speciesId,
                breedStrain: sale.breedStrain,
                saleType: sale.saleType,
                qty: sale.qty,
                pricePerUnitCents: sale.pricePerUnitCents,
                depositReceivedCents: sale.depositReceivedCents,
                paymentMethod: sale.paymentMethod,
                fromHatchTrayId: sale.fromHatchTrayId,
                fromHatchLabel: sale.fromHatchLabel,
                salePickupDate: sale.salePickupDate,
              }}
              initialLinkedTrayLabel={sale.fromHatchBatchTrayId}
              submitLabel="Save Changes"
              onCancel={() => onOpenChange(false)}
              onSubmit={async (values: SaleInput) => {
                await updateSale(sale.id, values);
                onOpenChange(false);
              }}
            />
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

export { EditSaleSheet };
