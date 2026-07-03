import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/**
 * YES/NO badge for paidInFull, green when paid, amber/red when there's a
 * balance due.
 */
function PaidBadge({ paidInFull, className }: { paidInFull: boolean; className?: string }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        paidInFull
          ? "border-green-600/30 bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400"
          : "border-amber-600/30 bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-400",
        className
      )}
    >
      {paidInFull ? "Paid: Yes" : "Paid: No"}
    </Badge>
  );
}

export { PaidBadge };
