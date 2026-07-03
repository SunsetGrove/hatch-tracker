import type { Metadata } from "next";

import {
  listBlackouts,
  listSpeciesOptions,
  listStreams,
} from "@/server/actions/planner";
import { todayDateString } from "@/lib/calc/tray-dates";
import { PlannerClient } from "@/components/planner/planner-client";

export const metadata: Metadata = { title: "Annual Planner | Hatch Tracker" };

export default async function PlannerPage() {
  const [blackouts, streams, species] = await Promise.all([
    listBlackouts(),
    listStreams(),
    listSpeciesOptions(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Annual Planner
        </h1>
        <p className="text-muted-foreground">
          Plan blackout/travel windows and recurring hatch-cycle streams. This
          is a forward-planning tool only — it is not linked to your real
          Active Trays.
        </p>
      </div>
      <PlannerClient
        initialBlackouts={blackouts}
        initialStreams={streams}
        speciesOptions={species}
        today={todayDateString()}
      />
    </div>
  );
}
