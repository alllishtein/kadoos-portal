import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

export type DashboardCardTone =
  | "default"
  | "emphasis"
  | "warning"
  | "positive"
  | "info"
  | "muted";

type Props = {
  code: string;
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  /** Semantic accent — keeps KPIs readable without looking identical. */
  tone?: DashboardCardTone;
  /** Larger value + more padding for a primary metric in a grid. */
  featured?: boolean;
  className?: string;
};

const TONE_SURFACE: Record<DashboardCardTone, string> = {
  default: "border-s-ink/15 bg-paper",
  emphasis: "border-s-blueprint bg-blueprint/[0.04]",
  warning: "border-s-signal bg-signal/[0.07]",
  positive: "border-s-line bg-line/[0.10]",
  info: "border-s-line/80 bg-paper",
  muted: "border-s-ink/10 bg-paper-dim/40",
};

const TONE_VALUE: Record<DashboardCardTone, string> = {
  default: "text-ink",
  emphasis: "text-blueprint",
  warning: "text-signal",
  positive: "text-blueprint-deep",
  info: "text-ink",
  muted: "text-ink-soft",
};

export function DashboardCard({
  code,
  label,
  value,
  detail,
  tone = "default",
  featured = false,
  className,
}: Props) {
  return (
    <article
      aria-label={label}
      className={cn(
        "group flex min-h-28 flex-col border border-ink/12 border-s-[3px] p-4 transition-[background-color,border-color] duration-[var(--motion-fast)] ease-[var(--ease-out)]",
        "hover:border-ink/22 hover:bg-paper-dim/35",
        "motion-reduce:transition-none",
        TONE_SURFACE[tone],
        featured && "min-h-36 sm:col-span-2 sm:row-span-2 sm:p-5",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p
          className="font-mono text-[10px] tracking-wider text-ink-soft/80"
          data-latin-nums="true"
          aria-hidden="true"
        >
          {code}
        </p>
        {tone === "warning" ? (
          <span
            className="mt-0.5 inline-block size-1.5 shrink-0 rounded-full bg-signal"
            aria-hidden="true"
          />
        ) : null}
      </div>
      <h3
        className={cn(
          "mt-1.5 font-normal leading-snug text-ink-soft",
          featured ? "text-sm" : "text-xs",
        )}
      >
        {label}
      </h3>
      <div
        className={cn(
          "mt-2 break-words font-semibold tracking-tight",
          featured ? "text-2xl sm:text-3xl" : "text-xl",
          TONE_VALUE[tone],
        )}
        data-latin-nums="true"
      >
        {value}
      </div>
      {detail ? (
        <div className="mt-auto pt-3 text-[11px] leading-relaxed text-ink-soft">
          {detail}
        </div>
      ) : null}
    </article>
  );
}
