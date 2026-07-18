import { ContactPageView } from "@/components/website/contact/contact-page-view";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "تماس با ما",
  description:
    "تماس با گروه مهندسی کادوس — آدرس دفتر، راه‌های ارتباطی، ساعات کاری و مسیرهای مشاوره و همکاری.",
  path: "/contact",
});

/**
 * Website Sprint 4 — Contact (informational; no form backend yet).
 */
export default function ContactPage() {
  return <ContactPageView />;
}
