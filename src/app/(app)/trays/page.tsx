import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function TraysPage() {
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
      <Card>
        <CardHeader>
          <CardTitle>Coming soon</CardTitle>
          <CardDescription>
            This screen will show a dense, inline-editable table (desktop)
            or urgency-sorted card list (mobile) of active trays, with
            warning badges for lockdown-soon/hatch-overdue/hatch-imminent
            and a &quot;Move to Archive&quot; action.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
