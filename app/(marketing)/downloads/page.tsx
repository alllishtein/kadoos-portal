import { DownloadsPageView } from "@/components/website/downloads/downloads-page-view";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "دانلودها",
  description:
    "دانلودهای عمومی گروه مهندسی کادوس — پروفایل شرکت، کاتالوگ، گواهینامه، بروشور و اسناد.",
  path: "/downloads",
});

/**
 * Website Sprint 4 — Public downloads (cards only; no storage).
 */
export default function DownloadsPage() {
  return <DownloadsPageView />;
}
