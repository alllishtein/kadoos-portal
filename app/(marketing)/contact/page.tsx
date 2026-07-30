import { ContactPageView } from "@/components/website/contact/contact-page-view";
import { buildCmsMetadata } from "@/lib/services/website/seo-loader";

export async function generateMetadata() {
  return buildCmsMetadata({
    pageSlug: "contact",
    title: "تماس با ما",
    description:
      "تماس با گروه مهندسین کادوس — آدرس دفتر، راه‌های ارتباطی، ساعات کاری و مسیرهای مشاوره و همکاری.",
    path: "/contact",
  });
}

/**
 * Website Sprint 4 — Contact (informational; no form backend yet).
 */
export default function ContactPage() {
  return <ContactPageView />;
}
