import { FaqPageView } from "@/components/website/faq/faq-page-view";
import { buildCmsMetadata } from "@/lib/services/website/seo-loader";

export async function generateMetadata() {
  return buildCmsMetadata({
    pageSlug: "faq",
    title: "پرسش‌های متداول",
    description:
      "پرسش‌های متداول گروه مهندسین کادوس درباره شرکت، خدمات، همکاری، پروژه‌ها و موارد عمومی.",
    path: "/faq",
  });
}

/**
 * Website Sprint 4 — FAQ grouped accordion.
 */
export default function FaqPage() {
  return <FaqPageView />;
}
