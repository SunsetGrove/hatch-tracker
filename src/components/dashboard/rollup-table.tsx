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
import type { RollupRow } from "@/server/actions/dashboard-queries";

/**
 * Renders a by-species or by-breed rollup as a full-width sortable-looking
 * table on desktop (lg:) and an accordion (Grand Total pinned open/top,
 * not sorted away with the rest) on mobile. Both layouts read the same
 * server-computed rows.
 */
export function RollupTable({
  title,
  description,
  rows,
  grandTotal,
  groupLabel,
}: {
  title: string;
  description?: string;
  rows: RollupRow[];
  grandTotal: RollupRow;
  groupLabel: string;
}) {
  if (rows.length === 0) {
    return (
      <section className="space-y-2">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          {description ? (
            <p className="text-muted-foreground text-sm">{description}</p>
          ) : null}
        </div>
        <p className="text-muted-foreground text-sm">
          No archived trays yet — this table fills in once batches are moved
          to the archive.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-2">
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        {description ? (
          <p className="text-muted-foreground text-sm">{description}</p>
        ) : null}
      </div>

      {/* Desktop: full-width table, Grand Total pinned as the first row. */}
      <div className="hidden overflow-hidden rounded-lg border lg:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{groupLabel}</TableHead>
              <TableHead className="text-right">Trays</TableHead>
              <TableHead className="text-right">Eggs Set</TableHead>
              <TableHead className="text-right">Viable</TableHead>
              <TableHead className="text-right">Into Lockdown</TableHead>
              <TableHead className="text-right">Hatched</TableHead>
              <TableHead className="text-right">Fertility %</TableHead>
              <TableHead className="text-right">Hatch of Fertile %</TableHead>
              <TableHead className="text-right">Overall Hatch %</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <RollupTableRow row={grandTotal} isTotal />
            {rows.map((row) => (
              <RollupTableRow key={row.key} row={row} />
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile: accordion, Grand Total pinned at top and always visible
          (not collapsible into the sortable list below it). */}
      <div className="space-y-2 lg:hidden">
        <div className="bg-muted/50 rounded-lg border p-3">
          <RollupSummaryHeader row={grandTotal} isTotal />
          <RollupDetailGrid row={grandTotal} />
        </div>

        <Accordion type="single" collapsible className="rounded-lg border">
          {rows.map((row) => (
            <AccordionItem key={row.key} value={row.key} className="px-3">
              <AccordionTrigger>
                <RollupSummaryHeader row={row} />
              </AccordionTrigger>
              <AccordionContent>
                <RollupDetailGrid row={row} />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

function RollupTableRow({ row, isTotal }: { row: RollupRow; isTotal?: boolean }) {
  return (
    <TableRow className={isTotal ? "bg-muted/50 font-semibold" : undefined}>
      <TableCell>{row.label}</TableCell>
      <TableCell className="text-right tabular-nums">{row.trays}</TableCell>
      <TableCell className="text-right tabular-nums">{row.eggsSet}</TableCell>
      <TableCell className="text-right tabular-nums">{row.viableAtCandle}</TableCell>
      <TableCell className="text-right tabular-nums">{row.intoLockdown}</TableCell>
      <TableCell className="text-right tabular-nums">{row.hatched}</TableCell>
      <TableCell className="text-right tabular-nums">{formatPct(row.fertilityPct)}</TableCell>
      <TableCell className="text-right tabular-nums">
        {formatPct(row.hatchOfFertilePct)}
      </TableCell>
      <TableCell className="text-right tabular-nums">
        {formatPct(row.overallHatchPct)}
      </TableCell>
    </TableRow>
  );
}

function RollupSummaryHeader({ row, isTotal }: { row: RollupRow; isTotal?: boolean }) {
  return (
    <div className="flex w-full items-center justify-between gap-2 text-left">
      <span className={isTotal ? "font-semibold" : "font-medium"}>{row.label}</span>
      <span className="text-muted-foreground text-sm tabular-nums">
        {row.trays} tray{row.trays === 1 ? "" : "s"} &middot;{" "}
        {formatPct(row.overallHatchPct)} overall
      </span>
    </div>
  );
}

function RollupDetailGrid({ row }: { row: RollupRow }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
      <DetailItem label="Eggs Set" value={row.eggsSet} />
      <DetailItem label="Viable" value={row.viableAtCandle} />
      <DetailItem label="Into Lockdown" value={row.intoLockdown} />
      <DetailItem label="Hatched" value={row.hatched} />
      <DetailItem label="Fertility %" value={formatPct(row.fertilityPct)} />
      <DetailItem label="Hatch of Fertile %" value={formatPct(row.hatchOfFertilePct)} />
      <DetailItem label="Overall Hatch %" value={formatPct(row.overallHatchPct)} />
    </dl>
  );
}

function DetailItem({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex justify-between gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}
