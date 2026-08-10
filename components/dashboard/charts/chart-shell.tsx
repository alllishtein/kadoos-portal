"use client";

import {
  Component,
  type ErrorInfo,
  type ReactNode,
  useId,
} from "react";

import { cn } from "@/lib/utils/cn";

import type { ChartDomainAccent, ChartKindLabel } from "./chart-theme";

type ChartShellProps = {
  title: string;
  summary: string;
  children: ReactNode;
  className?: string;
  accent?: ChartDomainAccent;
  kindLabel?: ChartKindLabel;
};

type BoundaryState = {
  hasError: boolean;
};

const ACCENT_RAIL: Record<ChartDomainAccent, string> = {
  line: "border-s-line",
  signal: "border-s-signal",
  blueprint: "border-s-blueprint",
};

const ACCENT_CAP: Record<ChartDomainAccent, string> = {
  line: "bg-line/[0.08]",
  signal: "bg-signal/[0.07]",
  blueprint: "bg-blueprint/[0.06]",
};

/**
 * Isolates chart render failures so one broken chart cannot take down the dashboard.
 */
class ChartErrorBoundary extends Component<
  { children: ReactNode; title: string },
  BoundaryState
> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[dashboard-chart] ${this.props.title}`, error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <p className="p-4 text-sm text-ink-soft" role="status">
          نمایش نمودار «{this.props.title}» با خطا مواجه شد. سایر بخش‌های داشبورد
          همچنان در دسترس هستند.
        </p>
      );
    }
    return this.props.children;
  }
}

/** Lightweight skeleton used by next/dynamic loading fallbacks. */
export function ChartSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "h-64 w-full border border-ink/12 border-s-[3px] border-s-line/50 bg-ink/5",
        className,
      )}
    >
      <div className="flex h-full flex-col justify-end gap-2 p-4">
        <div className="h-px w-full bg-ink/15" />
        <div className="flex items-end gap-2">
          <div className="h-16 w-8 bg-ink/10" />
          <div className="h-24 w-8 bg-line/25" />
          <div className="h-12 w-8 bg-ink/10" />
          <div className="h-20 w-8 bg-blueprint/20" />
          <div className="h-10 w-8 bg-ink/10" />
          <div className="h-28 w-8 bg-signal/20" />
        </div>
      </div>
    </div>
  );
}

/**
 * Reusable client chart chrome: domain accent rail, sr-only data summary, error isolation.
 */
export function ChartShell({
  title,
  summary,
  children,
  className,
  accent = "line",
  kindLabel = "BAR",
}: ChartShellProps) {
  const headingId = useId();
  const summaryId = useId();

  return (
    <figure
      aria-labelledby={headingId}
      aria-describedby={summaryId}
      className={cn(
        "flex flex-col gap-3 border border-ink/12 border-s-[3px] bg-paper",
        ACCENT_RAIL[accent],
        className,
      )}
    >
      <figcaption
        className={cn(
          "border-b border-ink/10 px-4 py-3",
          ACCENT_CAP[accent],
        )}
      >
        <div className="flex items-baseline justify-between gap-2">
          <h3 id={headingId} className="text-sm font-semibold text-ink">
            {title}
          </h3>
          <span
            className="font-mono text-[10px] tracking-wider text-ink-soft"
            data-latin-nums="true"
            aria-hidden="true"
          >
            {kindLabel}
          </span>
        </div>
        <p id={summaryId} className="sr-only">
          {summary}
        </p>
      </figcaption>
      <ChartErrorBoundary title={title}>
        <div className="px-2 pb-3 pt-1 sm:px-3">{children}</div>
      </ChartErrorBoundary>
    </figure>
  );
}
