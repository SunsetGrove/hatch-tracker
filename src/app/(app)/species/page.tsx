import type { Metadata } from "next";

import { getFarmSpecies } from "@/server/actions/species";
import { SpeciesScreen } from "@/components/species/species-screen";

export const metadata: Metadata = { title: "Species | Hatch Tracker" };

export default async function SpeciesPage() {
  const species = await getFarmSpecies();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Species</h1>
        <p className="text-muted-foreground">
          Species reference table plus general incubation tips.
        </p>
      </div>
      <SpeciesScreen species={species} />
    </div>
  );
}
