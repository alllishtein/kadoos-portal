import Link from "next/link";
import { useId, type ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

export type DashboardSectionAccent =
  | "neutral"
  | "blueprint"
  | "line"
  | "signal"
  | "paper";

type Props = {
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  /** Domain color rail — visually separates adjacent widgets. */
  accent?: DashboardSectionAccent;
  children: ReactNode;
  className?: string;
};

const ACCENT_RAIL: Record<DashboardSectionAccent, string> = {
  neutral: "border-s-ink/25",
  blueprint: "border-s-blueprint",
  line: "border-s-line",
  signal: "border-s-signal",
  paper: "border-s-paper-dim",
};

const ACCENT_PANEL: Record<DashboardSectionAccent, string> = {
  neutral: "bg-paper",
  blueprint: "bg-gradient-to-l from-paper via-paper to-blueprint/[0.04]",
  line: "bg-gradient-to-l from-paper via-paper to-line/[0.08]",
  signal: "bg-gradient-to-l from-paper via-paper to-signal/[0.05]",
  paper: "bg-paper-dim/35",
};

export function DashboardSection({
  title,
  description,
  href,
  linkLabel,
  accent = "neutral",
  children,
  className,
}: Props) {
  const headingId = useId();
  const descriptionId = useId();

  return (
    <section
      aria-labelledby={headingId}
      aria-describedby={description ? descriptionId : undefined}
      className={cn(
        "border border-ink/12 border-s-[3px] p-4 sm:p-5",
        ACCENT_RAIL[accent],
        ACCENT_PANEL[accent],
        className,
      )}
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-ink/10 pb-3">
        <div className="min-w-0">
          <h2
            id={headingId}
            className="text-base font-semibold tracking-tight text-ink sm:text-lg"
          >
            {title}
          </h2>
          {description ? (
            <p
              id={descriptionId}
              className="mt-1 max-w-prose text-sm leading-relaxed text-ink-soft"
            >
              {description}
            </p>
          ) : null}
        </div>
        {href && linkLabel ? (
          <Link
            href={href}
            aria-label={`${linkLabel} — ${title}`}
            className={cn(
              "inline-flex shrink-0 items-center border border-ink/20 bg-paper px-3 py-1.5 text-xs font-medium text-ink",
              "transition-[border-color,background-color] duration-[var(--motion-fast)] ease-[var(--ease-out)]",
              "hover:border-blueprint/40 hover:bg-paper-dim/60",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blueprint",
              "motion-reduce:transition-none",
            )}
          >
            {linkLabel}
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}
