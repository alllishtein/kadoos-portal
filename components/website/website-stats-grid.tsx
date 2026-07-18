import { cn } from "@/lib/utils/cn";

export type WebsiteStatItem = {
  id: string;
  value: number;
  suffix?: string;
  label: string;
};

type WebsiteStatsGridProps = {
  items: WebsiteStatItem[];
  className?: string;
  /** `dark` for blueprint panels; `light` for paper sections. */
  surface?: "dark" | "light";
  columns?: "auto" | 2 | 3 | 4 | 5;
};

const columnClass = {
  auto: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
  2: "grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-4",
  5: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
} as const;

/**
 * Editorial statistics strip (not ERP KPIs).
 * Shared across Home / Projects — ready for CMS replacement.
 */
export function WebsiteStatsGrid({
  items,
  className,
  surface = "dark",
  columns = "auto",
}: WebsiteStatsGridProps) {
  const isDark = surface === "dark";

  return (
    <div className={cn("grid gap-3", columnClass[columns], className)}>
      {items.map((item) => (
        <div
          key={item.id}
          className={cn(
            "px-4 py-6 text-center sm:px-5",
            isDark
              ? "border border-paper/15 bg-blueprint/40"
              : "border border-ink/15 bg-paper",
          )}
        >
          <p
            className={cn(
              "font-mono text-3xl font-medium tabular-nums sm:text-4xl",
              isDark ? "text-paper" : "text-ink",
            )}
            data-latin-nums="true"
          >
            <span>{item.value}</span>
            {item.suffix ? (
              <span className={isDark ? "text-line" : "text-blueprint"}>{item.suffix}</span>
            ) : null}
          </p>
          <p
            className={cn(
              "website-small mt-2",
              isDark ? "text-paper/75" : "text-ink-soft",
            )}
          >
            {item.label}
          </p>
        </div>
      ))}
    </div>
  );
}
