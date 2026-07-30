import { DownloadsPageView } from "@/components/website/downloads/downloads-page-view";
import { buildCmsMetadata } from "@/lib/services/website/seo-loader";

export async function generateMetadata() {
  return buildCmsMetadata({
    pageSlug: "downloads",
    title: "دانلودها",
    description:
      "دانلودهای عمومی گروه مهندسین کادوس — پروفایل شرکت، کاتالوگ، گواهینامه، بروشور و اسناد.",
    path: "/downloads",
  });
}

/**
 * Website Sprint 4 — Public downloads (cards only; no storage).
 */
export default function DownloadsPage() {
  return <DownloadsPageView />;
}
