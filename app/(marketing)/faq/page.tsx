import { FaqPageView } from "@/components/website/faq/faq-page-view";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "پرسش‌های متداول",
  description:
    "پرسش‌های متداول گروه مهندسی کادوس درباره شرکت، خدمات، همکاری، پروژه‌ها و موارد عمومی.",
  path: "/faq",
});

/**
 * Website Sprint 4 — FAQ grouped accordion.
 */
export default function FaqPage() {
  return <FaqPageView />;
}
