import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function SetupPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Setup</h1>
        <p className="text-muted-foreground">
          Farm info, incubator defaults, and the editable Egg Source list.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Coming soon</CardTitle>
          <CardDescription>
            This screen will let you edit your farm name, season year,
            owner contact/notes, default incubation temp/humidity, and
            manage the Egg Source picklist.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
