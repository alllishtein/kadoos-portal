import { WebsiteBreadcrumb } from "@/components/website/website-breadcrumb";
import { WebsiteCtaGroup } from "@/components/website/website-hero";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsiteJsonLd } from "@/components/website/website-json-ld";
import { WebsiteSection } from "@/components/website/website-section";
import { WebsiteServiceCard } from "@/components/website/website-service-card";
import { WebsiteStickyCta } from "@/components/website/website-sticky-cta";
import { getServicesContent } from "@/lib/services/website/services-loader";
import { buildBreadcrumbJsonLd } from "@/lib/website/seo";

/**
 * Services index — CMS-driven via services-loader (static fallback).
 */
export async function ServicesPageView() {
  const {
    hero: servicesHero,
    intro: servicesIntro,
    services: websiteServices,
    method: servicesMethod,
    finalCta: servicesFinalCta,
  } = await getServicesContent();

  return (
    <>
      <WebsiteJsonLd
        data={buildBreadcrumbJsonLd([{ name: "خدمات", path: "/services" }])}
      />
      <WebsiteBreadcrumb code="SVC" items={[{ label: "خدمات" }]} />

      <WebsiteHero
        eyebrow={servicesHero.eyebrow}
        title={servicesHero.title}
        description={servicesHero.description}
        ctas={[
          {
            href: servicesHero.primaryCta.href,
            label: servicesHero.primaryCta.label,
            variant: "primary",
          },
          {
            href: servicesHero.secondaryCta.href,
            label: servicesHero.secondaryCta.label,
            variant: "secondary",
          },
        ]}
      />

      <WebsiteSection
        eyebrow={servicesIntro.eyebrow}
        title={servicesIntro.title}
        description={servicesIntro.description}
        tone="paper"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {websiteServices.map((service) => (
            <WebsiteServiceCard key={service.slug} service={service} linkToDetail />
          ))}
        </div>
      </WebsiteSection>

      <WebsiteSection
        eyebrow={servicesMethod.eyebrow}
        title={servicesMethod.title}
        description={servicesMethod.description}
        tone="paper-dim"
      >
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {servicesMethod.steps.map((step) => (
            <li key={step.id} className="border border-ink/15 bg-paper p-5">
              <p className="website-eyebrow mb-3 text-ink-soft" data-latin-nums="true">
                {`// ${step.code}`}
              </p>
              <h3 className="website-h3 text-ink">{step.title}</h3>
              <p className="website-small mt-2 text-ink-soft">{step.body}</p>
            </li>
          ))}
        </ol>
      </WebsiteSection>

      <WebsiteSection
        eyebrow={servicesFinalCta.eyebrow}
        title={servicesFinalCta.title}
        description={servicesFinalCta.description}
        tone="blueprint-animated"
        size="lg"
      >
        <WebsiteCtaGroup surface="dark" items={[...servicesFinalCta.ctas]} />
      </WebsiteSection>

      <WebsiteStickyCta
        primaryHref="/contact"
        primaryLabel="مشاوره و تماس"
        secondaryHref="/cooperate"
        secondaryLabel="همکاری"
      />
    </>
  );
}
