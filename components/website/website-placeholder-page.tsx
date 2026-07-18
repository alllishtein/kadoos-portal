import { WebsiteBreadcrumb } from "./website-breadcrumb";
import { WebsiteHero } from "./website-hero";
import { WebsiteSection } from "./website-section";
import { WebsiteCard } from "./website-card";

type WebsitePlaceholderPageProps = {
  title: string;
  description: string;
  code: string;
  /** Breadcrumb segment labels after خانه */
  breadcrumbLabel: string;
};

/**
 * Sprint 1 placeholder shell for marketing routes.
 * Real page content lands in later sprints — do not treat this as final UX.
 */
export function WebsitePlaceholderPage({
  title,
  description,
  code,
  breadcrumbLabel,
}: WebsitePlaceholderPageProps) {
  return (
    <>
      <WebsiteBreadcrumb code={code} items={[{ label: breadcrumbLabel }]} />
      <WebsiteHero
        eyebrow={`// ${code}`}
        title={title}
        description={description}
        ctas={[
          { href: "/contact", label: "تماس با ما", variant: "primary" },
          { href: "/careers", label: "فرصت‌های همکاری", variant: "secondary" },
        ]}
      />
      <WebsiteSection
        eyebrow="// FOUNDATION"
        title="زیرساخت وب‌سایت آماده است"
        description="محتوای این صفحه در اسپرینت‌های بعدی تکمیل می‌شود. ناوبری، چیدمان و مؤلفه‌های پایه در اسپرینت ۱ پیاده‌سازی شده‌اند."
        tone="paper"
      >
        <WebsiteCard variant="outlined">
          <p className="website-eyebrow mb-2" data-latin-nums="true">
            {"// STATUS"}
          </p>
          <p className="website-body text-ink-soft">
            این یک صفحهٔ موقتی است و جایگزین صفحهٔ نهایی نخواهد ماند.
          </p>
        </WebsiteCard>
      </WebsiteSection>
    </>
  );
}
