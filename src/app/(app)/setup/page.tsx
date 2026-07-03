import type { Metadata } from "next";

import { getFarmSetup } from "@/server/actions/setup";
import { SetupForm } from "@/components/setup/setup-form";

export const metadata: Metadata = { title: "Setup | Hatch Tracker" };

export default async function SetupPage() {
  const { farm, eggSources } = await getFarmSetup();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Setup</h1>
        <p className="text-muted-foreground">
          Farm info, incubator defaults, and the editable Egg Source list.
        </p>
      </div>
      <SetupForm farm={farm} eggSources={eggSources} />
    </div>
  );
}
