import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCents } from "@/lib/utils";

interface SalesStatCardsProps {
  ytdRevenueCents: number;
  ytdBirdsSold: number;
  unpaidBalanceCents: number;
}

/**
 * Summary stat row for /sales: YTD Revenue, YTD Birds Sold, Unpaid Balance.
 * Responsive grid consistent with other screens' stat-card pattern — 2
 * columns on mobile, up to 4 (here 3) on desktop.
 */
function SalesStatCards({
  ytdRevenueCents,
  ytdBirdsSold,
  unpaidBalanceCents,
}: SalesStatCardsProps) {
  const stats = [
    { label: "YTD Revenue", value: formatCents(ytdRevenueCents) },
    { label: "YTD Birds Sold", value: ytdBirdsSold.toLocaleString("en-US") },
    {
      label: "Unpaid Balance",
      value: formatCents(unpaidBalanceCents),
      emphasize: unpaidBalanceCents > 0,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="gap-2 py-4">
          <CardHeader className="px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              {stat.label}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4">
            <p
              className={
                "text-xl font-semibold tabular-nums lg:text-2xl " +
                ("emphasize" in stat && stat.emphasize ? "text-amber-600 dark:text-amber-500" : "")
              }
            >
              {stat.value}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export { SalesStatCards };
