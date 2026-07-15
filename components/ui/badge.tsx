import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

type BadgeProps = {
  children: ReactNode;
  className?: string;
  /** Drawing-sheet style tag, e.g. A-01 */
  code?: string;
};

export function Badge({ children, className, code }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 border border-ink/20 bg-paper-dim/60 px-2 py-0.5 text-xs text-ink",
        className,
      )}
    >
      {code ? (
        <span className="font-mono text-[10px] tracking-wider text-ink-soft">
          {code}
        </span>
      ) : null}
      {children}
    </span>
  );
}
