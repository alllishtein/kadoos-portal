import { WebsitePlaceholderPage } from "@/components/website/website-placeholder-page";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "وبلاگ",
  description: "مقالات و یادداشت‌های تخصصی.",
  path: "/blog",
});

export default function Page() {
  return (
    <WebsitePlaceholderPage
      title="وبلاگ"
      description="مقالات و یادداشت‌های تخصصی."
      code="BLG"
      breadcrumbLabel="وبلاگ"
    />
  );
}
