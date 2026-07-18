import type { RecruitmentStep } from "@/lib/website/careers-content";
import { cn } from "@/lib/utils/cn";

type RecruitmentTimelineProps = {
  steps: RecruitmentStep[];
  className?: string;
};

/**
 * Horizontal-on-desktop / stacked recruitment process steps.
 * Marketing only — does not implement recruitment workflow.
 */
export function RecruitmentTimeline({ steps, className }: RecruitmentTimelineProps) {
  return (
    <ol
      className={cn(
        "grid gap-4 sm:grid-cols-2 lg:grid-cols-5",
        className,
      )}
    >
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        return (
          <li key={step.id} className="relative border border-ink/15 bg-paper p-5">
            <p className="website-eyebrow mb-3 text-blueprint" data-latin-nums="true">
              {`// ${step.code}`}
            </p>
            <h3 className="website-h3 text-ink">{step.title}</h3>
            <p className="website-small mt-2 text-ink-soft">{step.body}</p>
            {!isLast ? (
              <span
                className="pointer-events-none absolute -start-2 top-1/2 hidden h-px w-4 -translate-y-1/2 bg-ink/20 lg:block"
                aria-hidden
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
