import { CareersPageView } from "@/components/website/careers/careers-page-view";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "فرصت‌های همکاری",
  description:
    "همکاری با گروه مهندسی کادوس — فرهنگ سازمانی، مزایا، فرآیند جذب و شروع درخواست از مسیر رسمی همکاری.",
  path: "/careers",
});

/**
 * Website Sprint 4 — Careers hub (talent marketing → `/cooperate`).
 */
export default function CareersPage() {
  return <CareersPageView />;
}
