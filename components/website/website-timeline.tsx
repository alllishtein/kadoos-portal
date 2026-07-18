import type { AboutTimelineItem } from "@/lib/website/about-content";
import { cn } from "@/lib/utils/cn";

type WebsiteTimelineProps = {
  items: AboutTimelineItem[];
  className?: string;
};

/**
 * Vertical RTL-friendly history timeline with mono year markers.
 */
export function WebsiteTimeline({ items, className }: WebsiteTimelineProps) {
  return (
    <ol className={cn("relative space-y-0", className)}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <li key={item.id} className="relative flex gap-5 pb-10 last:pb-0">
            <div className="flex w-16 shrink-0 flex-col items-center sm:w-20">
              <span
                className="website-eyebrow text-blueprint"
                data-latin-nums="true"
              >
                {item.year}
              </span>
              <span
                className="mt-3 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-blueprint bg-paper"
                aria-hidden
              />
              {!isLast ? (
                <span
                  className="mt-1 w-px flex-1 bg-ink/15"
                  aria-hidden
                />
              ) : null}
            </div>
            <div className="min-w-0 flex-1 border-b border-ink/10 pb-10 last:border-0 last:pb-0">
              <h3 className="website-h3 text-ink">{item.title}</h3>
              <p className="website-small mt-2 text-ink-soft">{item.body}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
