import { NewsIndexView } from "@/components/website/news/news-index-view";
import { buildCmsMetadata } from "@/lib/services/website/seo-loader";

export async function generateMetadata() {
  return buildCmsMetadata({
    pageSlug: "news",
    title: "اخبار",
    description:
      "اخبار و اطلاعیه‌های عمومی گروه مهندسین کادوس — پروژه‌ها، فراخوان همکاری و رویدادها.",
    path: "/news",
  });
}

type NewsPageProps = {
  searchParams: Promise<{ page?: string }>;
};

/**
 * Website Sprint 5 — News index (pagination-ready).
 */
export default async function NewsPage({ searchParams }: NewsPageProps) {
  const params = await searchParams;
  const page = Number.parseInt(params.page ?? "1", 10);
  return <NewsIndexView page={Number.isFinite(page) ? page : 1} />;
}
