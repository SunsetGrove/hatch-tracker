import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatPct } from "@/lib/utils";
import type { MonthlyRollupRow } from "@/server/actions/dashboard-queries";

export function MonthlySummaryTable({
  rows,
  year,
}: {
  rows: MonthlyRollupRow[];
  year: number;
}) {
  return (
    <section className="space-y-2">
      <div>
        <h2 className="text-lg font-semibold">Monthly Hatch Summary</h2>
        <p className="text-muted-foreground text-sm">
          {year} set dates, grouped by month (Jan-Dec, zero-filled).
        </p>
      </div>

      <div className="hidden overflow-hidden rounded-lg border lg:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Month</TableHead>
              <TableHead className="text-right">Trays</TableHead>
              <TableHead className="text-right">Eggs Set</TableHead>
              <TableHead className="text-right">Viable</TableHead>
              <TableHead className="text-right">Into Lockdown</TableHead>
              <TableHead className="text-right">Hatched</TableHead>
              <TableHead className="text-right">Fertility %</TableHead>
              <TableHead className="text-right">Overall Hatch %</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.month}>
                <TableCell>{row.monthLabel}</TableCell>
                <TableCell className="text-right tabular-nums">{row.trays}</TableCell>
                <TableCell className="text-right tabular-nums">{row.eggsSet}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {row.viableAtCandle}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {row.intoLockdown}
                </TableCell>
                <TableCell className="text-right tabular-nums">{row.hatched}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatPct(row.fertilityPct)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatPct(row.overallHatchPct)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="lg:hidden">
        <Accordion type="single" collapsible className="rounded-lg border">
          {rows.map((row) => (
            <AccordionItem key={row.month} value={String(row.month)} className="px-3">
              <AccordionTrigger>
                <div className="flex w-full items-center justify-between gap-2 text-left">
                  <span className="font-medium">
                    {row.monthLabel} {year}
                  </span>
                  <span className="text-muted-foreground text-sm tabular-nums">
                    {row.trays} tray{row.trays === 1 ? "" : "s"} &middot;{" "}
                    {formatPct(row.overallHatchPct)}
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Eggs Set</dt>
                    <dd className="tabular-nums">{row.eggsSet}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Viable</dt>
                    <dd className="tabular-nums">{row.viableAtCandle}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Into Lockdown</dt>
                    <dd className="tabular-nums">{row.intoLockdown}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Hatched</dt>
                    <dd className="tabular-nums">{row.hatched}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Fertility %</dt>
                    <dd className="tabular-nums">{formatPct(row.fertilityPct)}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Overall Hatch %</dt>
                    <dd className="tabular-nums">{formatPct(row.overallHatchPct)}</dd>
                  </div>
                </dl>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
