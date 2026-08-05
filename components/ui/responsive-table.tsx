import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

export type ResponsiveTableColumn<T> = {
  id: string;
  header: ReactNode;
  /** Desktop `<td>` content — also used for cards when `card.value` is omitted. */
  cell: (row: T, index: number) => ReactNode;
  headerClassName?: string;
  cellClassName?: string | ((row: T, index: number) => string | undefined);
  /**
   * Mobile card participation. Omit to hide from the card view.
   * Use `value` when `cell` wraps a Link (the card itself is the navigation target).
   */
  card?: {
    role: "primary" | "secondary" | "field";
    /** Shown as label for `role: "field"` (falls back to `header`). */
    label?: string;
    value?: (row: T, index: number) => ReactNode;
  };
};

type ResponsiveTableProps<T> = {
  items: T[];
  getRowKey: (row: T, index: number) => string;
  /** Detail route — whole card is tappable on mobile. */
  getRowHref: (row: T) => string;
  columns: ResponsiveTableColumn<T>[];
  /** Desktop `<table>` classes (preserve existing per-table markup). */
  tableClassName?: string;
  /** e.g. `min-w-[640px]` — desktop only. */
  minWidthClassName?: string;
  theadRowClassName?: string;
  /** Default desktop cell padding/classes; columns may append more. */
  tdClassName?: string;
  getRowClassName?: (row: T, index: number) => string | undefined;
  /** Optional footer / actions rendered outside the card link (mobile). */
  renderCardActions?: (row: T, index: number) => ReactNode;
};

function resolveCardValue<T>(
  column: ResponsiveTableColumn<T>,
  row: T,
  index: number,
): ReactNode {
  return column.card?.value?.(row, index) ?? column.cell(row, index);
}

/**
 * Desktop (`md+`): dense `<table>` (callers keep prior classes).
 * Mobile (`&lt; md`): stacked bordered cards (ADR-015 hairlines, min 44px tap).
 */
export function ResponsiveTable<T>({
  items,
  getRowKey,
  getRowHref,
  columns,
  tableClassName = "w-full text-sm",
  minWidthClassName,
  theadRowClassName = "border-b border-ink/20 bg-paper-dim/70 text-start",
  tdClassName = "px-3 py-2",
  getRowClassName,
  renderCardActions,
}: ResponsiveTableProps<T>) {
  const primaryCol = columns.find((c) => c.card?.role === "primary");
  const secondaryCol = columns.find((c) => c.card?.role === "secondary");
  const fieldCols = columns.filter((c) => c.card?.role === "field");

  return (
    <>
      <ul className="flex flex-col gap-2 md:hidden" role="list">
        {items.map((row, index) => {
          const href = getRowHref(row);
          const actions = renderCardActions?.(row, index);
          return (
            <li key={getRowKey(row, index)}>
              <div
                className={cn(
                  "border border-ink/20 bg-paper",
                  getRowClassName?.(row, index),
                )}
              >
                <Link
                  href={href}
                  className="flex min-h-11 flex-col gap-2 px-3 py-3 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
                >
                  {primaryCol ? (
                    <div className="text-sm font-medium text-ink">
                      {resolveCardValue(primaryCol, row, index)}
                    </div>
                  ) : null}
                  {secondaryCol ? (
                    <div className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
                      {resolveCardValue(secondaryCol, row, index)}
                    </div>
                  ) : null}
                  {fieldCols.length > 0 ? (
                    <dl className="grid gap-1.5 border-t border-ink/10 pt-2 text-xs">
                      {fieldCols.map((col) => (
                        <div
                          key={col.id}
                          className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5"
                        >
                          <dt className="font-mono text-[10px] tracking-wider text-ink-soft">
                            {col.card?.label ?? col.header}
                          </dt>
                          <dd className="text-end text-ink">
                            {resolveCardValue(col, row, index)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                </Link>
                {actions ? (
                  <div className="flex min-h-11 flex-wrap items-center gap-2 border-t border-ink/10 px-3 py-2">
                    {actions}
                  </div>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="hidden overflow-x-auto border border-ink/20 md:block">
        <table className={cn(tableClassName, minWidthClassName)}>
          <thead>
            <tr className={theadRowClassName}>
              {columns.map((col) => (
                <th
                  key={col.id}
                  className={cn(
                    "px-3 py-2 font-mono text-[10px] font-normal",
                    col.headerClassName,
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((row, index) => (
              <tr
                key={getRowKey(row, index)}
                className={cn(
                  "border-b border-ink/10 last:border-b-0 hover:bg-paper-dim/40",
                  getRowClassName?.(row, index),
                )}
              >
                {columns.map((col) => {
                  const extra =
                    typeof col.cellClassName === "function"
                      ? col.cellClassName(row, index)
                      : col.cellClassName;
                  return (
                    <td key={col.id} className={cn(tdClassName, extra)}>
                      {col.cell(row, index)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
