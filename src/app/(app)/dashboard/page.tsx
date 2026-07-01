import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function DashboardPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Stat-card rollups and hatch-rate breakdowns by species/breed/month.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Coming soon</CardTitle>
          <CardDescription>
            This screen will show Total Hatched, YTD Hatched, Active
            Batches, In Lockdown, Total Eggs Set, All-Time Hatch Rate, Best
            Tray Rate, YTD Revenue, and rollup tables by species/breed plus
            a monthly summary.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
