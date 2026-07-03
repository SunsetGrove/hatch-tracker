import { requireFarmId } from "@/server/auth/session";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { TopBar } from "@/components/layout/top-bar";
import { BottomTabBar } from "@/components/layout/bottom-tab-bar";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Redirects to /login if unauthenticated. `src/proxy.ts` already handles
  // this at the edge of the route, but this is a defense-in-depth check so
  // every (app) page can safely assume a farmId exists without re-checking.
  await requireFarmId();

  return (
    <div className="flex min-h-svh flex-col lg:flex-row">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to main content
      </a>
      <aside className="hidden w-60 shrink-0 border-r lg:flex lg:flex-col">
        <div className="flex h-14 items-center border-b px-4 font-semibold">
          Hatch Tracker
        </div>
        <SidebarNav />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 overflow-x-hidden p-4 pb-20 lg:p-6 lg:pb-6"
        >
          {children}
        </main>
        <BottomTabBar />
      </div>
    </div>
  );
}
