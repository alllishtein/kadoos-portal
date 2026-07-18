"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { WebsiteButton } from "@/components/website/website-button";
import { cn } from "@/lib/utils/cn";

type WebsiteStickyCtaProps = {
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  className?: string;
};

/**
 * Lightweight sticky conversion bar — appears after scroll.
 * Respects prefers-reduced-motion (still usable, no slide animation).
 */
export function WebsiteStickyCta({
  primaryHref = "/cooperate",
  primaryLabel = "درخواست همکاری",
  secondaryHref = "/contact",
  secondaryLabel = "تماس",
  className,
}: WebsiteStickyCtaProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 480);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center p-3 sm:p-4",
        "transition-opacity duration-[var(--motion-med)]",
        visible ? "opacity-100" : "opacity-0",
        className,
      )}
      aria-hidden={!visible}
    >
      <div
        className={cn(
          "pointer-events-auto flex max-w-lg items-center gap-2 border border-ink/20 bg-paper/95 px-3 py-2 shadow-sm backdrop-blur",
          !visible && "invisible",
        )}
      >
        <WebsiteButton href={primaryHref} variant="signal" size="sm">
          {primaryLabel}
        </WebsiteButton>
        <WebsiteButton href={secondaryHref} variant="secondary" size="sm">
          {secondaryLabel}
        </WebsiteButton>
        <Link
          href="/services"
          className="website-caption ms-1 hidden text-ink-soft underline-offset-2 hover:text-ink hover:underline sm:inline"
        >
          خدمات
        </Link>
      </div>
    </div>
  );
}
