import { BlogIndexView } from "@/components/website/blog/blog-index-view";
import { buildCmsMetadata } from "@/lib/services/website/seo-loader";

export async function generateMetadata() {
  return buildCmsMetadata({
    pageSlug: "blog",
    title: "وبلاگ",
    description:
      "وبلاگ تخصصی گروه مهندسین کادوس — یادداشت‌های مهندسی، اجرا، ایمنی و مدیریت پروژه.",
    path: "/blog",
  });
}

type BlogPageProps = {
  searchParams: Promise<{ page?: string }>;
};

/**
 * Website Sprint 5 — Blog index (pagination-ready).
 */
export default async function BlogPage({ searchParams }: BlogPageProps) {
  const params = await searchParams;
  const page = Number.parseInt(params.page ?? "1", 10);
  return <BlogIndexView page={Number.isFinite(page) ? page : 1} />;
}
