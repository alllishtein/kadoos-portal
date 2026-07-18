import type { ReactNode } from "react";
import Link from "next/link";

import { cn } from "@/lib/utils/cn";

type WebsiteCardProps = {
  children: ReactNode;
  href?: string;
  /** `interactive` adds hover affordance for clickable teaser cards. */
  variant?: "plain" | "interactive" | "outlined";
  className?: string;
};

/**
 * Card only when it is an interaction container (design sprint §5.5).
 * Prefer hairline/plain; avoid shadow stacks.
 */
export function WebsiteCard({
  children,
  className,
  href,
  variant = "outlined",
}: WebsiteCardProps) {
  const styles = cn(
    "rounded-[var(--radius-sm)] p-5",
    variant === "plain" && "bg-transparent",
    variant === "outlined" && "border border-ink/15 bg-paper",
    variant === "interactive" &&
      "border border-ink/15 bg-paper transition-colors duration-[var(--motion-fast)] hover:border-ink/35 hover:bg-paper-dim",
    className,
  );

  if (href) {
    return (
      <Link href={href} className={cn(styles, "block")}>
        {children}
      </Link>
    );
  }

  return <div className={styles}>{children}</div>;
}
