import { SiteSearchPageView } from "@/components/website/search/site-search-page-view";
import { buildCmsMetadata } from "@/lib/services/website/seo-loader";

export async function generateMetadata() {
  return buildCmsMetadata({
    title: "جستجوی وب‌سایت",
    description:
      "جستجوی محتوای عمومی گروه مهندسین کادوس — وبلاگ، اخبار، خدمات، پروژه‌ها و پرسش‌های متداول.",
    path: "/site-search",
    noIndex: true,
    robotsFollow: true,
  });
}

type SiteSearchPageProps = {
  searchParams: Promise<{ q?: string }>;
};

/**
 * Website Sprint 5 — Public site search (not ERP `/search`).
 */
export default async function SiteSearchPage({ searchParams }: SiteSearchPageProps) {
  const params = await searchParams;
  return <SiteSearchPageView query={params.q?.trim() ?? ""} />;
}
