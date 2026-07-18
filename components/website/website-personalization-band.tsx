"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

import type { PersonalizedHomeBlocks } from "@/lib/services/website/personalization";

const STORAGE_KEY = "kadoos_visit_count";

type Props = {
  initial: PersonalizedHomeBlocks;
};

function subscribe() {
  return () => undefined;
}

function readVisitorKind(): "new" | "returning" | "campaign" {
  if (typeof window === "undefined") return "new";
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("utm_campaign")) return "campaign";
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const count = Number(raw || "0") || 0;
    const next = count + 1;
    window.localStorage.setItem(STORAGE_KEY, String(next));
    return next > 1 ? "returning" : "new";
  } catch {
    return "new";
  }
}

function ctaFor(
  kind: "new" | "returning" | "campaign",
  fallback: PersonalizedHomeBlocks["dynamicCta"],
): PersonalizedHomeBlocks["dynamicCta"] {
  if (kind === "returning") {
    return {
      title: "دوباره خوش آمدید",
      description: "ادامه مسیر همکاری یا پیگیری مشاوره قبلی.",
      href: "/consultation",
      label: "ادامه مشاوره",
    };
  }
  if (kind === "campaign") {
    const utm =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("utm_campaign")
        : null;
    return {
      title: "پیشنهاد ویژه کمپین",
      description: "از همین صفحه درخواست مشاوره ثبت کنید.",
      href: utm
        ? `/consultation?utm_campaign=${encodeURIComponent(utm)}`
        : "/consultation",
      label: "ثبت درخواست کمپین",
    };
  }
  return fallback;
}

/**
 * Client personalization island — localStorage visit counter only (no consent cookies).
 * Uses useSyncExternalStore to avoid effect-driven setState.
 */
export function WebsitePersonalizationBand({ initial }: Props) {
  const visitorKind = useSyncExternalStore(
    subscribe,
    readVisitorKind,
    () => initial.visitorKind,
  );
  const dynamicCta = ctaFor(visitorKind, initial.dynamicCta);
  const eyebrow =
    visitorKind === "returning"
      ? "// RETURNING"
      : visitorKind === "campaign"
        ? "// CAMPAIGN"
        : "// WELCOME";

  return (
    <section className="border-y border-ink/10 bg-paper-dim/50">
      <div className="mx-auto max-w-[var(--site-max)] px-4 py-10 sm:px-6">
        <p className="website-eyebrow text-line" data-latin-nums="true">
          {eyebrow}
        </p>
        <h2 className="website-h2 mt-2 text-ink">{dynamicCta.title}</h2>
        <p className="website-body mt-2 max-w-2xl text-ink-soft">
          {dynamicCta.description}
        </p>
        <Link
          href={dynamicCta.href}
          data-cta={dynamicCta.label}
          className="mt-4 inline-flex border border-blueprint bg-blueprint px-4 py-2 text-sm text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
        >
          {dynamicCta.label}
        </Link>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold text-ink">مطالب پیشنهادی</h3>
            <ul className="mt-3 space-y-2">
              {initial.recommendedArticles.map((article) => (
                <li key={`${article.kind}-${article.slug}`}>
                  <Link
                    href={
                      article.kind === "BLOG"
                        ? `/blog/${article.slug}`
                        : `/news/${article.slug}`
                    }
                    className="text-sm text-blueprint underline-offset-2 hover:underline"
                  >
                    {article.title}
                  </Link>
                </li>
              ))}
              {initial.recommendedArticles.length === 0 ? (
                <li className="text-sm text-ink-soft">مطلبی نیست.</li>
              ) : null}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-ink">خدمات مرتبط</h3>
            <ul className="mt-3 space-y-2">
              {initial.relatedServices.map((service) => (
                <li key={service.href}>
                  <Link
                    href={service.href}
                    className="text-sm text-blueprint underline-offset-2 hover:underline"
                  >
                    {service.title}
                  </Link>
                  <p className="text-xs text-ink-soft">{service.summary}</p>
                </li>
              ))}
            </ul>
          </div>
          {initial.relatedProjects?.length ? (
            <div className="md:col-span-2">
              <h3 className="text-sm font-semibold text-ink">پروژه‌های پیشنهادی</h3>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {initial.relatedProjects.map((project) => (
                  <li key={project.href + project.title}>
                    <Link
                      href={project.href}
                      className="text-sm text-blueprint underline-offset-2 hover:underline"
                    >
                      {project.title}
                    </Link>
                    <p className="text-xs text-ink-soft">{project.summary}</p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
