import { Badge } from "@/components/ui/badge";
import { diffDays, todayDateString } from "@/lib/calc/tray-dates";
import type { TrayDerived } from "@/components/trays/tray-derived";

/**
 * Colored warning badges driven by the calc lib's flags:
 * amber "Lockdown in N days", red "Hatch overdue", green "Hatching now".
 */
export function TrayWarningBadges({ derived }: { derived: TrayDerived }) {
  const badges: React.ReactNode[] = [];

  if (derived.hatchOverdue || derived.hatchLate) {
    badges.push(
      <Badge key="hatch-overdue" variant="destructive">
        Hatch overdue
      </Badge>
    );
  } else if (derived.hatchImminent) {
    const label =
      derived.daysToHatch === 0
        ? "Hatching now"
        : `Hatch in ${derived.daysToHatch}d`;
    badges.push(
      <Badge
        key="hatch-imminent"
        className="border-transparent bg-green-700 text-white"
      >
        {label}
      </Badge>
    );
  }

  if (derived.lockdownSoon) {
    const daysToLockdown = diffDays(derived.lockdownDate, todayDateString());
    const label =
      daysToLockdown <= 0 ? "Lockdown today" : `Lockdown in ${daysToLockdown}d`;
    badges.push(
      <Badge
        key="lockdown-soon"
        className="border-transparent bg-amber-700 text-white"
      >
        {label}
      </Badge>
    );
  }

  if (badges.length === 0) return null;

  return <div className="flex flex-wrap gap-1">{badges}</div>;
}
