"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { contextualCtaForPath } from "@/lib/website/contextual-cta";

/**
 * Path-aware contextual CTA band (Sprint 15).
 * Suppressed on Home (`/`) so the page keeps a single recruitment CTA block.
 */
export function WebsiteContextualCta({
  className,
}: {
  className?: string;
}) {
  const pathname = usePathname() ?? "/";
  if (pathname === "/") {
    return null;
  }

  const cta = contextualCtaForPath(pathname);

  return (
    <aside
      className={
        className ??
        "border-y border-ink/10 bg-paper-dim/40 px-4 py-8 sm:px-6"
      }
    >
      <div className="mx-auto max-w-[var(--site-max)]">
        <p className="website-eyebrow text-line" data-latin-nums="true">
          {cta.eyebrow}
        </p>
        <h2 className="website-h3 mt-2 text-ink">{cta.title}</h2>
        <p className="website-body mt-2 max-w-2xl text-ink-soft">
          {cta.description}
        </p>
        <Link
          href={cta.href}
          data-cta={cta.label}
          className="mt-4 inline-flex border border-blueprint bg-blueprint px-4 py-2 text-sm text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
        >
          {cta.label}
        </Link>
      </div>
    </aside>
  );
}
