import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function PlannerPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Annual Planner
        </h1>
        <p className="text-muted-foreground">
          Blackout windows and recurring hatch-cycle streams.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Coming soon</CardTitle>
          <CardDescription>
            This screen will let you define blackout windows (travel dates
            with a buffer) and Streams that generate a table of upcoming
            Set/Candle/Lockdown/Hatch/Pickup cycles with conflict badges.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
