import { WebsiteButton } from "@/components/website/website-button";
import { WebsiteCard } from "@/components/website/website-card";
import { WebsiteCtaGroup } from "@/components/website/website-hero";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsiteJsonLd } from "@/components/website/website-json-ld";
import { WebsiteReveal } from "@/components/website/website-reveal";
import { WebsiteSection } from "@/components/website/website-section";
import { WebsiteContainer } from "@/components/website/website-container";
import { getHomeContent } from "@/lib/services/website/homepage-loader";
import {
  resolveOrganizationExtras,
  resolvePageCustomJsonLd,
} from "@/lib/services/website/seo-loader";
import {
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
} from "@/lib/website/seo";

import { HomeHeroMedia } from "./home-hero-media";
import { HomeProjectCard } from "./home-project-card";
import { HomeStatsGrid } from "./home-stats-grid";

/**
 * Lean Home composition — CMS-driven via homepage-loader (static fallback).
 * Removed from render (CMS keys retained): gallery, why, faq, final CTA,
 * personalization band, news. Shell contextual CTA is suppressed on `/`.
 */
export async function HomePageView() {
  const [
    {
      hero: homeHero,
      intro: homeIntro,
      stats: homeStats,
      services: homeServices,
      projects: homeProjects,
      recruitment: homeRecruitment,
    },
    org,
    customJsonLd,
  ] = await Promise.all([
    getHomeContent(),
    resolveOrganizationExtras(),
    resolvePageCustomJsonLd("home"),
  ]);

  const jsonLd: Record<string, unknown>[] = [
    buildOrganizationJsonLd({
      logoUrl: org.logoUrl,
      sameAs: org.sameAs,
      email: org.email,
      telephone: org.telephone,
      address: org.address,
    }),
    buildWebSiteJsonLd(),
  ];
  if (customJsonLd) {
    if (Array.isArray(customJsonLd)) {
      jsonLd.push(...customJsonLd);
    } else {
      jsonLd.push(customJsonLd);
    }
  }

  return (
    <>
      <WebsiteJsonLd data={jsonLd} />

      {/* 1. Hero */}
      <WebsiteHero
        brandFirst
        brand={homeHero.brand}
        eyebrow={homeHero.eyebrow}
        title={homeHero.title}
        description={homeHero.description}
        media={<HomeHeroMedia />}
        mediaIntensity="full"
        ctas={[
          {
            href: homeHero.primaryCta.href,
            label: homeHero.primaryCta.label,
            variant: "signal",
          },
          {
            href: homeHero.secondaryCta.href,
            label: homeHero.secondaryCta.label,
            variant: "secondary",
          },
        ]}
      />

      {/* 2. Intro strip — CMS `intro.description` (short-form); who/mission/vision not rendered */}
      <section
        aria-label={homeIntro.title}
        className="border-b border-ink/10 bg-paper"
      >
        <WebsiteContainer className="py-[var(--section-y-sm)]">
          <WebsiteReveal>
            <p className="website-eyebrow mb-3" data-latin-nums="true">
              {homeIntro.eyebrow}
            </p>
            <p className="website-body max-w-[var(--content-max)] text-ink-soft">
              {homeIntro.description}
            </p>
          </WebsiteReveal>
        </WebsiteContainer>
      </section>

      {/* 3. Statistics */}
      <WebsiteSection
        eyebrow="// METRICS"
        title="در یک نگاه"
        description="شاخص‌های تحریریه‌ای از مقیاس فعالیت — نه داشبورد عملیاتی پرتال."
        tone="blueprint-animated"
      >
        <HomeStatsGrid items={homeStats} />
      </WebsiteSection>

      {/* 4. Services preview */}
      <WebsiteSection
        eyebrow="// SERVICES"
        title="خدمات مهندسی"
        description="شش حوزهٔ اصلی توانمندی؛ جزئیات کامل در صفحات خدمات."
        tone="paper-dim"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {homeServices.map((service, index) => (
            <WebsiteReveal key={service.slug} delayMs={index * 60}>
              <WebsiteCard href={`/services`} variant="interactive">
                <p className="website-eyebrow mb-2" data-latin-nums="true">
                  {`// ${service.code}`}
                </p>
                <h3 className="website-h3 text-ink">{service.title}</h3>
                <p className="website-small mt-2 text-ink-soft">{service.summary}</p>
              </WebsiteCard>
            </WebsiteReveal>
          ))}
        </div>
        <div className="mt-8">
          <WebsiteButton href="/services" variant="secondary">
            همهٔ خدمات
          </WebsiteButton>
        </div>
      </WebsiteSection>

      {/* 5. Featured projects */}
      <WebsiteSection
        eyebrow="// PROJECTS"
        title="پروژه‌های منتخب"
        description="نمونه‌های عمومی و تحریریه‌ای — مستقل از پروژه‌های عملیاتی پرتال."
        tone="paper"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {homeProjects.map((project, index) => (
            <WebsiteReveal key={project.slug} delayMs={index * 60}>
              <HomeProjectCard project={project} />
            </WebsiteReveal>
          ))}
        </div>
        <div className="mt-8">
          <WebsiteButton href="/projects" variant="secondary">
            مشاهدهٔ همهٔ پروژه‌ها
          </WebsiteButton>
        </div>
      </WebsiteSection>

      {/* 6. Recruitment CTA — sole mid/end-page conversion block */}
      <WebsiteSection
        eyebrow={homeRecruitment.eyebrow}
        title={homeRecruitment.title}
        description={homeRecruitment.description}
        tone="blueprint"
      >
        <WebsiteReveal>
          <WebsiteCtaGroup
            surface="dark"
            items={[
              {
                href: homeRecruitment.primaryCta.href,
                label: homeRecruitment.primaryCta.label,
                variant: "signal",
              },
              {
                href: homeRecruitment.secondaryCta.href,
                label: homeRecruitment.secondaryCta.label,
                variant: "secondary",
              },
            ]}
          />
        </WebsiteReveal>
      </WebsiteSection>
    </>
  );
}
