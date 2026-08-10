import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

type Props = {
  children: ReactNode;
  /** Accessible name for the KPI group. */
  label: string;
  /**
   * Column preset. Prefer domain-specific layouts over one forever-identical grid.
   */
  columns?: 2 | 3 | 4 | 5 | 6;
  className?: string;
};

const COLUMN_CLASS: Record<NonNullable<Props["columns"]>, string> = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
  5: "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5",
  6: "sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6",
};

/**
 * Gap-based KPI mosaic (replaces the old shared-border sheet that made every
 * widget look identical).
 */
export function DashboardKpiGrid({
  children,
  label,
  columns = 4,
  className,
}: Props) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "grid grid-cols-1 gap-3",
        COLUMN_CLASS[columns],
        className,
      )}
    >
      {children}
    </div>
  );
}
