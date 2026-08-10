import Link from "next/link";

import { WebsiteBreadcrumb } from "@/components/website/website-breadcrumb";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsiteJsonLd } from "@/components/website/website-json-ld";
import { WebsiteSection } from "@/components/website/website-section";
import type { LegalPageContent } from "@/lib/website/legal-content";
import { buildBreadcrumbJsonLd } from "@/lib/website/seo";

type Props = {
  content: LegalPageContent;
  /** Canonical public path, e.g. `/privacy` or `/terms`. */
  path: string;
};

/**
 * Lightweight legal pages — static editorial copy (Website v1.1 debt).
 */
export function LegalPageView({ content, path }: Props) {
  return (
    <>
      <WebsiteJsonLd
        data={buildBreadcrumbJsonLd([
          { name: content.breadcrumbLabel, path },
        ])}
      />
      <WebsiteBreadcrumb
        code={content.code}
        items={[{ label: content.breadcrumbLabel }]}
      />
      <WebsiteHero
        eyebrow={`// ${content.code}`}
        title={content.title}
        description={content.description}
        ctas={[
          { href: "/", label: "بازگشت به خانه", variant: "primary" },
          { href: "/contact", label: "تماس با ما", variant: "secondary" },
        ]}
      />
      <WebsiteSection
        eyebrow="// LEGAL"
        title="نسخه منتشرشده"
        description={`آخرین به‌روزرسانی: ${content.updatedAt}`}
        tone="paper"
        size="sm"
      >
        <p className="website-body text-sm text-ink-soft">
          این متن پایه حقوقی وب‌سایت است. برای قراردادهای رسمی یا تعهدات فنی
          مهندسی، لطفاً از کانال‌های رسمی شرکت استفاده کنید.
        </p>
      </WebsiteSection>
      {content.sections.map((section, index) => (
        <WebsiteSection
          key={section.id}
          eyebrow={`// ${String(index + 1).padStart(2, "0")}`}
          title={section.title}
          tone={index % 2 === 0 ? "paper-dim" : "paper"}
          size="sm"
        >
          <div className="flex max-w-[var(--content-max)] flex-col gap-3">
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="website-body text-ink-soft leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>
        </WebsiteSection>
      ))}
      <WebsiteSection
        eyebrow="// RELATED"
        title="صفحات مرتبط"
        tone="paper-dim"
        size="sm"
      >
        <div className="flex flex-wrap gap-3 text-sm">
          {content.code === "PRV" ? (
            <Link href="/terms" className="text-blueprint underline-offset-2 hover:underline">
              شرایط استفاده
            </Link>
          ) : (
            <Link href="/privacy" className="text-blueprint underline-offset-2 hover:underline">
              حریم خصوصی
            </Link>
          )}
          <Link href="/contact" className="text-blueprint underline-offset-2 hover:underline">
            تماس با ما
          </Link>
          <Link href="/faq" className="text-blueprint underline-offset-2 hover:underline">
            پرسش‌های متداول
          </Link>
        </div>
      </WebsiteSection>
    </>
  );
}
