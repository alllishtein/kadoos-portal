import type { ReactNode } from "react";
import Link from "next/link";

import { cn } from "@/lib/utils/cn";

import {
  WebsiteButton,
  type WebsiteButtonVariant,
} from "./website-button";
import { WebsiteContainer } from "./website-container";

export type WebsiteCtaItem = {
  href: string;
  label: string;
  variant?: WebsiteButtonVariant;
};

type WebsiteCtaGroupProps = {
  items: WebsiteCtaItem[];
  className?: string;
  surface?: "default" | "dark";
};

export function WebsiteCtaGroup({
  items,
  className,
  surface = "default",
}: WebsiteCtaGroupProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      {items.map((item) => (
        <WebsiteButton
          key={`${item.href}-${item.label}`}
          href={item.href}
          variant={item.variant ?? "secondary"}
          surface={surface}
        >
          {item.label}
        </WebsiteButton>
      ))}
    </div>
  );
}

type WebsiteHeroProps = {
  brand?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  ctas?: WebsiteCtaItem[];
  /** Optional atmosphere slot (image / pattern) — full-bleed behind content. */
  media?: ReactNode;
  /** `subtle` dims decorative media; `full` keeps photo/media at full strength. */
  mediaIntensity?: "subtle" | "full";
  /**
   * When true, media receives pointer events (e.g. WebGL orbit) while copy/CTAs
   * stay clickable via pointer-events passthrough on the content stack.
   */
  interactiveMedia?: boolean;
  className?: string;
  /** When true, brand line is visually dominant over title (Home). */
  brandFirst?: boolean;
};

/**
 * Full-bleed marketing hero. No cards, no floating badges, one CTA group.
 */
export function WebsiteHero({
  brand = "گروه مهندسین کادوس",
  eyebrow = "// KADOOS ENG",
  title,
  description,
  ctas = [],
  media,
  mediaIntensity = "subtle",
  interactiveMedia = false,
  className,
  brandFirst = false,
}: WebsiteHeroProps) {
  return (
    <section
      className={cn(
        "relative isolate flex min-h-[var(--hero-min)] flex-col justify-end overflow-hidden",
        "website-blueprint-panel website-blueprint-panel-animated",
        className,
      )}
    >
      {media ? (
        <div
          className={cn(
            "absolute inset-0 -z-10",
            interactiveMedia ? "pointer-events-auto" : "pointer-events-none",
            mediaIntensity === "subtle" ? "opacity-40" : "opacity-100",
          )}
        >
          {media}
        </div>
      ) : null}

      <WebsiteContainer
        className={cn(
          "relative z-0 pb-16 pt-28 sm:pb-20 sm:pt-32",
          interactiveMedia &&
            "pointer-events-none [&_a]:pointer-events-auto [&_button]:pointer-events-auto",
        )}
      >
        <p className="website-eyebrow mb-4 text-line" data-latin-nums="true">
          {eyebrow}
        </p>

        {brandFirst ? (
          <>
            <p className="website-display text-paper">{brand}</p>
            <h1 className="website-h2 mt-4 max-w-[var(--content-max)] font-medium text-paper/90">
              {title}
            </h1>
          </>
        ) : (
          <>
            <Link
              href="/"
              className="website-small mb-3 inline-block font-medium text-line hover:text-paper"
            >
              {brand}
            </Link>
            <h1 className="website-h1 max-w-[var(--content-max)] text-paper">{title}</h1>
          </>
        )}

        {description ? (
          <p className="website-body mt-5 max-w-[var(--content-max)] text-paper/75">
            {description}
          </p>
        ) : null}

        {ctas.length > 0 ? (
          <WebsiteCtaGroup className="mt-8" items={ctas} surface="dark" />
        ) : null}
      </WebsiteContainer>
    </section>
  );
}
