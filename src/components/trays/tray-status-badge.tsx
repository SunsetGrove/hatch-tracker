import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Tray } from "@/types";

const STATUS_STYLES: Record<Tray["status"], string> = {
  active: "border-transparent bg-blue-600 text-white",
  lockdown: "border-transparent bg-amber-500 text-white",
  complete: "border-transparent bg-green-600 text-white",
};

const STATUS_LABELS: Record<Tray["status"], string> = {
  active: "Active",
  lockdown: "Lockdown",
  complete: "Complete",
};

export function TrayStatusBadge({
  status,
  className,
}: {
  status: Tray["status"];
  className?: string;
}) {
  return (
    <Badge className={cn(STATUS_STYLES[status], className)}>
      {STATUS_LABELS[status]}
    </Badge>
  );
}
