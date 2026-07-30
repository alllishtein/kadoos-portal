import { CareersPageView } from "@/components/website/careers/careers-page-view";
import { buildCmsMetadata } from "@/lib/services/website/seo-loader";

export async function generateMetadata() {
  return buildCmsMetadata({
    pageSlug: "careers",
    title: "فرصت‌های همکاری",
    description:
      "همکاری با گروه مهندسین کادوس — فرهنگ سازمانی، مزایا، فرآیند جذب و شروع درخواست از مسیر رسمی همکاری.",
    path: "/careers",
  });
}

/**
 * Website Sprint 4 — Careers hub (talent marketing → `/cooperate`).
 */
export default function CareersPage() {
  return <CareersPageView />;
}
