import type { Metadata } from "next";

import { getActiveTrays, getTraysScreenContext } from "@/server/actions/trays";
import { TraysScreen } from "@/components/trays/trays-screen";

export const metadata: Metadata = { title: "Active Trays | Hatch Tracker" };

export default async function TraysPage() {
  const [trays, context] = await Promise.all([
    getActiveTrays(),
    getTraysScreenContext(),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Active Trays
        </h1>
        <p className="text-muted-foreground">
          The core screen — every in-progress incubation batch.
        </p>
      </div>
      <TraysScreen
        initialTrays={trays}
        farm={context.farm}
        species={context.species}
        eggSources={context.eggSources}
        batchTrayIds={context.batchTrayIds}
      />
    </div>
  );
}
