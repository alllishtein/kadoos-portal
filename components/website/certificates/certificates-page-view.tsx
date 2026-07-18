import { CertificateCard } from "@/components/website/certificate-card";
import { WebsiteBreadcrumb } from "@/components/website/website-breadcrumb";
import { WebsiteCtaGroup } from "@/components/website/website-hero";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsiteSection } from "@/components/website/website-section";
import {
  certificatesFinalCta,
  certificatesHero,
  certificatesIntro,
  websiteCertificates,
} from "@/lib/website/certificates-content";

/**
 * Public certificates & licenses — CMS-ready placeholders.
 */
export function CertificatesPageView() {
  return (
    <>
      <WebsiteBreadcrumb code="CRT" items={[{ label: "گواهینامه‌ها" }]} />

      <WebsiteHero
        eyebrow={certificatesHero.eyebrow}
        title={certificatesHero.title}
        description={certificatesHero.description}
        ctas={[
          {
            href: certificatesHero.primaryCta.href,
            label: certificatesHero.primaryCta.label,
            variant: "primary",
          },
          {
            href: certificatesHero.secondaryCta.href,
            label: certificatesHero.secondaryCta.label,
            variant: "secondary",
          },
        ]}
      />

      <WebsiteSection
        eyebrow={certificatesIntro.eyebrow}
        title={certificatesIntro.title}
        description={certificatesIntro.description}
        tone="paper"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {websiteCertificates.map((item) => (
            <CertificateCard key={item.id} item={item} />
          ))}
        </div>
      </WebsiteSection>

      <WebsiteSection
        eyebrow={certificatesFinalCta.eyebrow}
        title={certificatesFinalCta.title}
        description={certificatesFinalCta.description}
        tone="blueprint-animated"
        size="lg"
      >
        <WebsiteCtaGroup surface="dark" items={[...certificatesFinalCta.ctas]} />
      </WebsiteSection>
    </>
  );
}
