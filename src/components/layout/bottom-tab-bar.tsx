"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import { NAV_LINKS } from "@/components/layout/nav-links";

/**
 * Quick-access bottom tab bar for mobile (the most-used screens). Full nav
 * (all 7 links) remains available via the hamburger drawer in the top bar.
 */
const BOTTOM_TAB_HREFS = ["/dashboard", "/trays", "/planner", "/sales"];

export function BottomTabBar() {
  const pathname = usePathname();
  const tabs = NAV_LINKS.filter((link) => BOTTOM_TAB_HREFS.includes(link.href));

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t bg-background lg:hidden">
      {tabs.map((link) => {
        const isActive =
          pathname === link.href || pathname.startsWith(`${link.href}/`);
        const Icon = link.icon;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "flex flex-1 flex-col items-center gap-1 py-2 text-xs font-medium",
              isActive ? "text-primary" : "text-muted-foreground"
            )}
          >
            <Icon className="size-5" />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
