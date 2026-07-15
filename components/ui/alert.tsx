import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

type AlertTone = "error" | "info" | "success";

type AlertProps = {
  tone?: AlertTone;
  title?: string;
  children: ReactNode;
  className?: string;
};

const toneClass: Record<AlertTone, string> = {
  error: "border-signal/50 bg-signal/10 text-ink",
  info: "border-line/60 bg-line/10 text-ink",
  success: "border-blueprint/40 bg-blueprint/5 text-ink",
};

export function Alert({
  tone = "info",
  title,
  children,
  className,
}: AlertProps) {
  return (
    <div
      role="alert"
      className={cn(
        "border px-3 py-2.5 text-sm",
        toneClass[tone],
        className,
      )}
    >
      {title ? <p className="mb-1 font-semibold">{title}</p> : null}
      <div className="text-ink-soft">{children}</div>
    </div>
  );
}
