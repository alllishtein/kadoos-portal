import type { FaqItem } from "@/lib/website/faq-content";
import { cn } from "@/lib/utils/cn";

type WebsiteFaqProps = {
  items: FaqItem[];
  className?: string;
  /** Optional id prefix for stable disclosure ids */
  idPrefix?: string;
};

/**
 * Accessible FAQ accordion using native `<details>` / `<summary>`.
 * Shared by FAQ page and reusable for future CMS-driven groups.
 */
export function WebsiteFaq({ items, className, idPrefix = "faq" }: WebsiteFaqProps) {
  return (
    <div className={cn("divide-y divide-ink/15 border border-ink/15", className)}>
      {items.map((item) => (
        <details
          key={item.id}
          id={`${idPrefix}-${item.id}`}
          className="website-faq-details group bg-paper open:bg-paper-dim/40"
        >
          <summary className="cursor-pointer px-4 py-4 sm:px-5">
            <span className="flex items-start justify-between gap-4">
              <span className="website-h3 text-base font-semibold text-ink sm:text-lg">
                {item.question}
              </span>
              <span
                aria-hidden
                className="mt-1 shrink-0 font-mono text-sm text-ink-soft transition-transform duration-[var(--motion-fast)] group-open:rotate-45"
                data-latin-nums="true"
              >
                +
              </span>
            </span>
          </summary>
          <div className="website-body border-t border-ink/10 px-4 py-4 text-ink-soft sm:px-5">
            {item.answer}
          </div>
        </details>
      ))}
    </div>
  );
}
