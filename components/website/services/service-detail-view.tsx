import { ServiceIcon } from "@/components/website/service-icon";
import { WebsiteBreadcrumb } from "@/components/website/website-breadcrumb";
import { WebsiteButton } from "@/components/website/website-button";
import { WebsiteCtaGroup } from "@/components/website/website-hero";
import { WebsiteContainer } from "@/components/website/website-container";
import { WebsiteJsonLd } from "@/components/website/website-json-ld";
import { WebsiteRecommendationsGrid } from "@/components/website/website-recommendations-grid";
import { WebsiteSection } from "@/components/website/website-section";
import { WebsiteStickyCta } from "@/components/website/website-sticky-cta";
import type { ServicesContent } from "@/lib/services/website/services-loader";
import { getSmartRecommendations } from "@/lib/services/website/recommendations";
import type { WebsiteServiceItem } from "@/lib/website/services-content";
import {
  buildBreadcrumbJsonLd,
  buildServiceJsonLd,
} from "@/lib/website/seo";

type ServiceDetailViewProps = {
  service: WebsiteServiceItem;
  method: ServicesContent["method"];
  finalCta: ServicesContent["finalCta"];
};

const SERVICE_SCOPE_BULLETS: Record<string, string[]> = {
  "epc-projects": [
    "تعریف دامنه مهندسی، تأمین و اجرا",
    "برنامه‌ریزی فازبندی و کنترل ریسک",
    "گزارش‌دهی منظم به کارفرما",
  ],
  "industrial-construction": [
    "طراحی و اجرای فضاهای صنعتی",
    "هماهنگی تجهیزات و تأسیسات",
    "نظارت کیفیت در کارگاه",
  ],
  "civil-engineering": [
    "طراحی و کنترل سازه",
    "نظارت اجرایی عمرانی",
    "هماهنگی با ناظر و پیمانکار",
  ],
  "mechanical-engineering": [
    "طراحی تأسیسات مکانیکی",
    "هماهنگی پایپینگ و تجهیزات",
    "بازبینی مدارک اجرایی",
  ],
  "electrical-engineering": [
    "طراحی سیستم‌های قدرت",
    "کنترل و اتوماسیون صنعتی",
    "نظارت نصب و راه‌اندازی",
  ],
  "oil-and-gas": [
    "پشتیبانی مهندسی پروژه‌های انرژی",
    "هماهنگی میدانی و بازدید فنی",
    "مستندسازی و گزارش پیشرفت",
  ],
  "project-management": [
    "برنامه‌ریزی زمان و هزینه",
    "مدیریت ذی‌نفعان",
    "کنترل تغییرات و ریسک",
  ],
  consulting: [
    "امکان‌سنجی و بررسی فنی",
    "بهینه‌سازی طرح",
    "توصیه‌های تخصصی برای تصمیم‌گیری",
  ],
};

function scopeBullets(service: WebsiteServiceItem) {
  return (
    SERVICE_SCOPE_BULLETS[service.slug] ?? [
      "مشاوره و طراحی تخصصی",
      "هماهنگی اجرا و نظارت",
      "گزارش‌دهی شفاف به کارفرما",
    ]
  );
}

export async function ServiceDetailView({
  service,
  method,
  finalCta,
}: ServiceDetailViewProps) {
  const recommendations = await getSmartRecommendations({
    excludeSlugs: [service.slug],
    limit: 3,
  });

  return (
    <>
      <WebsiteJsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "خدمات", path: "/services" },
            { name: service.title, path: `/services/${service.slug}` },
          ]),
          buildServiceJsonLd({
            name: service.title,
            description: service.summary,
            path: `/services/${service.slug}`,
            // Iranian engineering firm — country-level only; no fake city list.
            areaServedName: "Iran",
          }),
        ]}
      />

      <WebsiteBreadcrumb
        code="SVC"
        items={[
          { label: "خدمات", href: "/services" },
          { label: service.title },
        ]}
      />

      <header className="border-b border-ink/10 bg-paper">
        <WebsiteContainer className="py-12 sm:py-16">
          <div className="mb-6 text-blueprint">
            <ServiceIcon id={service.icon} />
          </div>
          <p className="website-eyebrow mb-3 text-line" data-latin-nums="true">
            {`// ${service.code}`}
          </p>
          <h1 className="website-h1 max-w-[var(--content-max)] text-ink">
            {service.title}
          </h1>
          <p className="website-body mt-4 max-w-[var(--content-max)] text-ink-soft">
            {service.summary}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <WebsiteButton href={service.cta.href} variant="primary">
              {service.cta.label}
            </WebsiteButton>
            <WebsiteButton href="/services/compare" variant="secondary">
              مقایسه خدمات
            </WebsiteButton>
          </div>
        </WebsiteContainer>
      </header>

      <WebsiteSection
        eyebrow="// SCOPE"
        title="دامنه خدمت"
        description="خلاصه‌ای از خروجی‌های معمول این حوزه — قابل تطبیق با نیاز پروژه شما."
        tone="paper"
      >
        <ul className="grid gap-3 sm:grid-cols-3">
          {scopeBullets(service).map((item) => (
            <li
              key={item}
              className="border border-ink/15 bg-paper-dim/40 px-4 py-4 text-sm text-ink"
            >
              {item}
            </li>
          ))}
        </ul>
      </WebsiteSection>

      <WebsiteSection
        eyebrow={method.eyebrow}
        title={method.title}
        description={method.description}
        tone="paper-dim"
      >
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {method.steps.map((step) => (
            <li key={step.id} className="border border-ink/15 bg-paper p-5">
              <p
                className="website-eyebrow mb-3 text-ink-soft"
                data-latin-nums="true"
              >
                {`// ${step.code}`}
              </p>
              <h2 className="website-h3 text-ink">{step.title}</h2>
              <p className="website-small mt-2 text-ink-soft">{step.body}</p>
            </li>
          ))}
        </ol>
      </WebsiteSection>

      <WebsiteSection
        eyebrow="// RELATED"
        title="ادامه مسیر"
        description="مطالب و نمونه‌کارهای مرتبط برای تصمیم‌گیری سریع‌تر."
        tone="paper"
      >
        <WebsiteRecommendationsGrid data={recommendations} />
      </WebsiteSection>

      <WebsiteSection
        eyebrow={finalCta.eyebrow}
        title={finalCta.title}
        description={finalCta.description}
        tone="blueprint-animated"
        size="lg"
      >
        <WebsiteCtaGroup surface="dark" items={[...finalCta.ctas]} />
      </WebsiteSection>

      <WebsiteStickyCta
        primaryLabel={service.cta.label}
        primaryHref={service.cta.href}
      />
    </>
  );
}
