/**
 * Column-group visibility config for the desktop Active Trays table. ~27
 * fields is too many to show at once even on a wide screen, so columns
 * are bucketed into toggleable groups. "Core" is always shown (can't be
 * hidden) — everything else defaults per the plan's default view:
 * Tray ID, Species, Set Date, Status, Candle/Lockdown/Hatch dates,
 * Days to Hatch, Eggs Set, Hatched, Overall Hatch%.
 */
export type ColumnGroupId =
  | "dates"
  | "funnelCounts"
  | "rates"
  | "incubatorSettings"
  | "notes";

export interface ColumnGroupDef {
  id: ColumnGroupId;
  label: string;
  /** Whether this group is visible by default. */
  defaultVisible: boolean;
}

export const COLUMN_GROUPS: ColumnGroupDef[] = [
  { id: "dates", label: "Dates", defaultVisible: true },
  { id: "funnelCounts", label: "Funnel Counts", defaultVisible: true },
  { id: "rates", label: "Rates", defaultVisible: true },
  { id: "incubatorSettings", label: "Incubator Settings", defaultVisible: false },
  { id: "notes", label: "Notes", defaultVisible: false },
];

export function defaultColumnGroupState(): Record<ColumnGroupId, boolean> {
  return Object.fromEntries(
    COLUMN_GROUPS.map((g) => [g.id, g.defaultVisible])
  ) as Record<ColumnGroupId, boolean>;
}
