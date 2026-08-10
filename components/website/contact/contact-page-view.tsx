import { ContactCard } from "@/components/website/contact-card";
import { WebsiteBreadcrumb } from "@/components/website/website-breadcrumb";
import { WebsiteContactForm } from "@/components/website/website-contact-form";
import { WebsiteCtaGroup } from "@/components/website/website-hero";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsiteJsonLd } from "@/components/website/website-json-ld";
import { WebsiteSection } from "@/components/website/website-section";
import { getContactContent } from "@/lib/services/website/contact-loader";
import { buildBreadcrumbJsonLd } from "@/lib/website/seo";

/**
 * Contact page — CMS content + public intake form → ERP Ticket.
 */
export async function ContactPageView() {
  const {
    hero: contactHero,
    office: contactOffice,
    methods: contactMethods,
    departments: contactCards,
    hours: contactHours,
    map: contactMap,
    finalCta: contactFinalCta,
  } = await getContactContent();

  return (
    <>
      <WebsiteJsonLd
        data={buildBreadcrumbJsonLd([{ name: "تماس", path: "/contact" }])}
      />
      <WebsiteBreadcrumb code="CNT" items={[{ label: "تماس" }]} />

      <WebsiteHero
        eyebrow={contactHero.eyebrow}
        title={contactHero.title}
        description={contactHero.description}
        ctas={[
          {
            href: contactHero.primaryCta.href,
            label: contactHero.primaryCta.label,
            variant: "primary",
          },
          {
            href: "/consultation",
            label: "درخواست مشاوره مهندسی",
            variant: "signal",
          },
        ]}
      />

      <WebsiteSection
        eyebrow="// INTAKE"
        title="ارسال پیام"
        description="پیام شما در سامانه پشتیبانی ثبت و به واحد مربوط ارجاع می‌شود."
        tone="paper"
      >
        <WebsiteContactForm />
      </WebsiteSection>

      <WebsiteSection
        eyebrow="// OFFICE"
        title="اطلاعات دفتر"
        description="آدرس و مشخصات دفتر مرکزی."
        tone="paper-dim"
      >
        <div className="border border-ink/15 bg-paper-dim p-6 sm:p-8">
          <h3 className="website-h3 text-ink">{contactOffice.name}</h3>
          <p className="website-body mt-3 text-ink-soft">{contactOffice.address}</p>
          <p className="website-small mt-2 text-ink-soft">{contactOffice.city}</p>
          {contactOffice.postalHint ? (
            <p className="website-caption mt-4 text-ink-soft">{contactOffice.postalHint}</p>
          ) : null}
        </div>
      </WebsiteSection>

      <WebsiteSection
        eyebrow="// CHANNELS"
        title="راه‌های ارتباطی"
        description="تلفن، ایمیل و ورود به پرتال برای کاربران دارای دسترسی."
        tone="paper"
      >
        <ul className="grid gap-4 sm:grid-cols-2">
          {contactMethods.map((method) => (
            <li key={method.id} className="border border-ink/15 bg-paper p-5">
              <p className="website-eyebrow mb-2" data-latin-nums="true">
                {`// ${method.code}`}
              </p>
              <h3 className="website-h3 text-ink">{method.label}</h3>
              {method.href ? (
                <a
                  href={method.href}
                  className="website-body mt-2 inline-block text-blueprint underline-offset-2 hover:underline"
                  data-latin-nums="true"
                >
                  {method.value}
                </a>
              ) : (
                <p className="website-body mt-2 text-ink" data-latin-nums="true">
                  {method.value}
                </p>
              )}
              {method.note ? (
                <p className="website-caption mt-2 text-ink-soft">{method.note}</p>
              ) : null}
            </li>
          ))}
        </ul>
      </WebsiteSection>

      <WebsiteSection
        eyebrow="// PATHWAYS"
        title="مسیرهای تماس"
        description="بسته به نیازتان مسیر مناسب را انتخاب کنید."
        tone="paper-dim"
      >
        <div className="grid gap-4 md:grid-cols-3">
          {contactCards.map((card) => (
            <ContactCard key={card.id} item={card} />
          ))}
        </div>
      </WebsiteSection>

      <WebsiteSection
        eyebrow="// HOURS"
        title="ساعات کاری"
        description="پاسخ‌گویی در ساعات اداری."
        tone="paper"
      >
        <ul className="divide-y divide-ink/15 border border-ink/15 bg-paper">
          {contactHours.map((row) => (
            <li
              key={row.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5"
            >
              <span className="website-body text-ink">{row.days}</span>
              <span className="website-small font-mono text-ink-soft" data-latin-nums="true">
                {row.hours}
              </span>
            </li>
          ))}
        </ul>
      </WebsiteSection>

      <WebsiteSection
        eyebrow={contactMap.eyebrow}
        title={contactMap.title}
        description={contactMap.description}
        tone="paper-dim"
      >
        <div className="border border-ink/15 bg-paper-dim p-6 sm:p-8">
          <p className="website-body text-ink-soft">{contactMap.addressLabel}</p>
          <a
            href={contactMap.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-[var(--radius-sm)] border border-ink/30 bg-transparent px-4 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-paper-dim"
          >
            {contactMap.mapsCtaLabel}
          </a>
        </div>
      </WebsiteSection>

      <WebsiteSection
        eyebrow={contactFinalCta.eyebrow}
        title={contactFinalCta.title}
        description={contactFinalCta.description}
        tone="blueprint-animated"
        size="lg"
      >
        <WebsiteCtaGroup surface="dark" items={[...contactFinalCta.ctas]} />
      </WebsiteSection>
    </>
  );
}
