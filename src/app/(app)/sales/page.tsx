import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function SalesPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Sales</h1>
        <p className="text-muted-foreground">
          Sales log with live-computed totals and balances.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Coming soon</CardTitle>
          <CardDescription>
            This screen will show YTD Revenue / Birds Sold / Unpaid Balance
            summary stats plus a sales log (table on desktop, cards on
            mobile) with a &quot;From Hatch&quot; combobox tied to trays.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
