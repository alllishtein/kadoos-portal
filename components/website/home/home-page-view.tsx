import Link from "next/link";

import { WebsiteButton } from "@/components/website/website-button";
import { WebsiteCard } from "@/components/website/website-card";
import { WebsiteCtaGroup } from "@/components/website/website-hero";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsiteJsonLd } from "@/components/website/website-json-ld";
import { WebsiteSection } from "@/components/website/website-section";
import { getHomeContent } from "@/lib/services/website/homepage-loader";
import {
  resolveOrganizationExtras,
  resolvePageCustomJsonLd,
} from "@/lib/services/website/seo-loader";
import { getPersonalizedHomeBlocks } from "@/lib/services/website/personalization";
import {
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
} from "@/lib/website/seo";

import { WebsitePersonalizationBand } from "@/components/website/website-personalization-band";
import { HomeFaqAccordion } from "./home-faq-accordion";
import { HomeHeroBlueprintArt } from "./home-hero-blueprint-art";
import { HomeStatsGrid } from "./home-stats-grid";

/**
 * Full Home page composition — CMS-driven via homepage-loader (static fallback).
 */
export async function HomePageView() {
  const [
    {
      hero: homeHero,
      intro: homeIntro,
      stats: homeStats,
      services: homeServices,
      projects: homeProjects,
      whyItems: homeWhyItems,
      recruitment: homeRecruitment,
      news: homeNews,
      faqPreview: homeFaqPreview,
      finalCta: homeFinalCta,
    },
    org,
    customJsonLd,
    personalization,
  ] = await Promise.all([
    getHomeContent(),
    resolveOrganizationExtras(),
    resolvePageCustomJsonLd("home"),
    getPersonalizedHomeBlocks(),
  ]);

  const jsonLd: Record<string, unknown>[] = [
    buildOrganizationJsonLd({
      logoUrl: org.logoUrl,
      sameAs: org.sameAs,
      email: org.email,
      telephone: org.telephone,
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
        media={<HomeHeroBlueprintArt />}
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

      <WebsitePersonalizationBand initial={personalization} />

      {/* 2. Company introduction */}
      <WebsiteSection
        eyebrow={homeIntro.eyebrow}
        title={homeIntro.title}
        description={homeIntro.description}
        tone="paper"
      >
        <div className="grid gap-6 md:grid-cols-3">
          {[homeIntro.whoWeAre, homeIntro.mission, homeIntro.vision].map((block) => (
            <div key={block.title} className="border-s-2 border-line/60 ps-4">
              <h3 className="website-h3 text-ink">{block.title}</h3>
              <p className="website-body mt-3 text-ink-soft">{block.body}</p>
            </div>
          ))}
        </div>
      </WebsiteSection>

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
          {homeServices.map((service) => (
            <WebsiteCard
              key={service.slug}
              href={`/services`}
              variant="interactive"
            >
              <p className="website-eyebrow mb-2" data-latin-nums="true">
                {`// ${service.code}`}
              </p>
              <h3 className="website-h3 text-ink">{service.title}</h3>
              <p className="website-small mt-2 text-ink-soft">{service.summary}</p>
            </WebsiteCard>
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
          {homeProjects.map((project) => (
            <WebsiteCard
              key={project.slug}
              href="/projects"
              variant="interactive"
              className="flex flex-col"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="website-eyebrow" data-latin-nums="true">
                  {`// ${project.code}`}
                </p>
                <p className="website-caption" data-latin-nums="true">
                  {project.location}
                </p>
              </div>
              <h3 className="website-h3 mt-3 text-ink">{project.title}</h3>
              <p className="website-caption mt-1 text-line">{project.discipline}</p>
              <p className="website-small mt-3 flex-1 text-ink-soft">{project.summary}</p>
            </WebsiteCard>
          ))}
        </div>
        <div className="mt-8">
          <WebsiteButton href="/projects" variant="secondary">
            مشاهدهٔ همهٔ پروژه‌ها
          </WebsiteButton>
        </div>
      </WebsiteSection>

      {/* 6. Why choose Kadoos */}
      <WebsiteSection
        eyebrow="// WHY KADOOS"
        title="چرا کادوس"
        description="ترکیب تجربه، استاندارد مهندسی و پشتیبانی عملیاتی."
        tone="paper-dim"
      >
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {homeWhyItems.map((item, index) => (
            <li key={item.id} className="border border-ink/15 bg-paper p-5">
              <p className="website-eyebrow mb-3 text-ink-soft" data-latin-nums="true">
                {`// ${String(index + 1).padStart(2, "0")}`}
              </p>
              <h3 className="website-h3 text-ink">{item.title}</h3>
              <p className="website-small mt-2 text-ink-soft">{item.body}</p>
            </li>
          ))}
        </ol>
      </WebsiteSection>

      {/* 7. Recruitment CTA — primary conversion */}
      <WebsiteSection
        eyebrow={homeRecruitment.eyebrow}
        title={homeRecruitment.title}
        description={homeRecruitment.description}
        tone="blueprint"
      >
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
        <p className="website-caption mt-6 text-paper/60">
          فرم همکاری موجود است — بدون ساخت مسیر موازی.{" "}
          <Link href="/cooperate" className="text-line underline-offset-2 hover:underline">
            /cooperate
          </Link>
        </p>
      </WebsiteSection>

      {/* 8. Latest news preview */}
      <WebsiteSection
        eyebrow="// NEWS"
        title="آخرین اخبار"
        description="پیش‌نمایش ثابت؛ اتصال کامل اخبار/وبلاگ در اسپرینت‌های بعدی."
        tone="paper"
      >
        <div className="grid gap-4 md:grid-cols-3">
          {homeNews.map((item) => (
            <WebsiteCard
              key={item.slug}
              href={`/news/${item.slug}`}
              variant="interactive"
            >
              <p className="website-caption" data-latin-nums="true">
                {item.dateLabel}
              </p>
              <h3 className="website-h3 mt-2 text-ink">{item.title}</h3>
              <p className="website-small mt-2 text-ink-soft">{item.summary}</p>
            </WebsiteCard>
          ))}
        </div>
        <div className="mt-8">
          <WebsiteButton href="/news" variant="ghost">
            همهٔ اخبار
          </WebsiteButton>
        </div>
      </WebsiteSection>

      {/* 9. FAQ preview */}
      <WebsiteSection
        eyebrow="// FAQ"
        title="پرسش‌های متداول"
        description="نمونه‌ای از سوالات رایج؛ فهرست کامل در صفحهٔ FAQ."
        tone="paper-dim"
      >
        <HomeFaqAccordion items={homeFaqPreview} />
        <div className="mt-8">
          <WebsiteButton href="/faq" variant="secondary">
            مشاهدهٔ همهٔ سوالات
          </WebsiteButton>
        </div>
      </WebsiteSection>

      {/* 10. Final CTA */}
      <WebsiteSection
        eyebrow={homeFinalCta.eyebrow}
        title={homeFinalCta.title}
        description={homeFinalCta.description}
        tone="blueprint-animated"
        size="lg"
      >
        <WebsiteCtaGroup surface="dark" items={[...homeFinalCta.ctas]} />
      </WebsiteSection>
    </>
  );
}
