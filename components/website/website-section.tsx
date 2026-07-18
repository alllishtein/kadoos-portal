import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

import { WebsiteContainer } from "./website-container";

type WebsiteSectionProps = HTMLAttributes<HTMLElement> & {
  children: ReactNode;
  /** Visual atmosphere */
  tone?: "paper" | "paper-dim" | "blueprint" | "blueprint-animated";
  size?: "sm" | "md" | "lg";
  containerWidth?: "site" | "wide" | "narrow" | "content";
  /** When false, children are full-bleed (no container). */
  contained?: boolean;
  eyebrow?: string;
  title?: string;
  description?: string;
};

const sizeClass = {
  sm: "py-[var(--section-y-sm)]",
  md: "py-[var(--section-y)]",
  lg: "py-[var(--section-y-lg)]",
} as const;

const toneClass = {
  paper: "bg-paper text-ink",
  "paper-dim": "bg-paper-dim text-ink",
  blueprint: "website-blueprint-panel",
  "blueprint-animated": "website-blueprint-panel website-blueprint-panel-animated",
} as const;

/**
 * One-job marketing section: optional eyebrow + H2 + short support + content.
 */
export function WebsiteSection({
  children,
  className,
  tone = "paper",
  size = "md",
  containerWidth = "site",
  contained = true,
  eyebrow,
  title,
  description,
  ...props
}: WebsiteSectionProps) {
  const isBlueprint = tone === "blueprint" || tone === "blueprint-animated";

  const header = title ? (
    <header className="mb-8 max-w-[var(--content-max)]">
      {eyebrow ? (
        <p className="website-eyebrow mb-3" data-latin-nums="true">
          {eyebrow}
        </p>
      ) : null}
      <h2 className={cn("website-h2", isBlueprint ? "text-paper" : "text-ink")}>{title}</h2>
      {description ? (
        <p
          className={cn(
            "website-body mt-3",
            isBlueprint ? "text-paper/80" : "text-ink-soft",
          )}
        >
          {description}
        </p>
      ) : null}
    </header>
  ) : null;

  const body = (
    <>
      {header}
      {children}
    </>
  );

  return (
    <section className={cn(sizeClass[size], toneClass[tone], className)} {...props}>
      {contained ? (
        <WebsiteContainer width={containerWidth}>{body}</WebsiteContainer>
      ) : (
        body
      )}
    </section>
  );
}
