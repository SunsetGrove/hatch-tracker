import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function ArchivePage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Archive</h1>
        <p className="text-muted-foreground">
          Completed hatch batches, filterable by species/breed/season.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Coming soon</CardTitle>
          <CardDescription>
            This screen will show archived trays with the same table/card
            duality as Active Trays, filterable by species/breed/season and
            editable in place for corrections.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
