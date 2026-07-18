import type { HomeStatItem } from "@/lib/website/home-content";
import { cn } from "@/lib/utils/cn";

type HomeStatsGridProps = {
  items: HomeStatItem[];
  className?: string;
};

/**
 * Editorial statistics strip (not ERP KPIs).
 * Numbers are static content — ready for CMS replacement.
 */
export function HomeStatsGrid({ items, className }: HomeStatsGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5",
        className,
      )}
    >
      {items.map((item) => (
        <div
          key={item.id}
          className="border border-paper/15 bg-blueprint/40 px-4 py-6 text-center sm:px-5"
        >
          <p
            className="font-mono text-3xl font-medium tabular-nums text-paper sm:text-4xl"
            data-latin-nums="true"
          >
            <span>{item.value}</span>
            {item.suffix ? <span className="text-line">{item.suffix}</span> : null}
          </p>
          <p className="website-small mt-2 text-paper/75">{item.label}</p>
        </div>
      ))}
    </div>
  );
}
