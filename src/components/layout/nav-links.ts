import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Settings,
  Bird,
  LayoutGrid,
  Archive,
  CalendarRange,
  Receipt,
} from "lucide-react";

export interface NavLink {
  href: string;
  label: string;
  icon: LucideIcon;
}

/**
 * Shared nav config for both the desktop sidebar and the mobile
 * drawer/bottom bar so the two layouts never drift out of sync.
 */
export const NAV_LINKS: NavLink[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/setup", label: "Setup", icon: Settings },
  { href: "/species", label: "Species", icon: Bird },
  { href: "/trays", label: "Active Trays", icon: LayoutGrid },
  { href: "/archive", label: "Archive", icon: Archive },
  { href: "/planner", label: "Planner", icon: CalendarRange },
  { href: "/sales", label: "Sales", icon: Receipt },
];
