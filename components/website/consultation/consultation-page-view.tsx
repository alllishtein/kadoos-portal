import { WebsiteBreadcrumb } from "@/components/website/website-breadcrumb";
import { WebsiteConsultationForm } from "@/components/website/website-consultation-form";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsiteJsonLd } from "@/components/website/website-json-ld";
import { WebsiteSection } from "@/components/website/website-section";
import { buildBreadcrumbJsonLd } from "@/lib/website/seo";

/**
 * Consultation request — public intake → ERP Ticket (SUPPORT).
 */
export function ConsultationPageView() {
  return (
    <>
      <WebsiteJsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "مشاوره مهندسی", path: "/consultation" },
          ]),
        ]}
      />
      <WebsiteBreadcrumb
        code="CNS"
        items={[
          { label: "تماس", href: "/contact" },
          { label: "مشاوره مهندسی" },
        ]}
      />
      <WebsiteHero
        eyebrow="// CONSULTATION"
        title="درخواست مشاوره مهندسی"
        description="خدمت، نوع پروژه و زمان تماس را مشخص کنید تا درخواست در سامانه پشتیبانی ثبت شود."
        ctas={[
          { href: "/services", label: "خدمات", variant: "secondary" },
          { href: "/contact", label: "تماس عمومی", variant: "ghost" },
        ]}
      />
      <WebsiteSection
        eyebrow="// REQUEST"
        title="فرم مشاوره"
        description="این مسیر جایگزین استخدام نیست — برای همکاری تخصصی از /cooperate استفاده کنید."
        tone="paper"
      >
        <WebsiteConsultationForm />
      </WebsiteSection>
    </>
  );
}
