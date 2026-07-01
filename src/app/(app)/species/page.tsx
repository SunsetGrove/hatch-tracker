import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function SpeciesPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Species</h1>
        <p className="text-muted-foreground">
          Species reference table plus general incubation tips.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Coming soon</CardTitle>
          <CardDescription>
            This screen will show the 10 seeded species (and any farm-custom
            species) with their hatch/candle/lockdown/pickup day offsets and
            temperature/humidity targets, plus a general tips panel.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
