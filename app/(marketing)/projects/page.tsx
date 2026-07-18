import { WebsitePlaceholderPage } from "@/components/website/website-placeholder-page";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "پروژه‌ها",
  description: "نمونه کارهای منتخب و پروژه‌های عمومی.",
  path: "/projects",
});

export default function Page() {
  return (
    <WebsitePlaceholderPage
      title="پروژه‌ها"
      description="نمونه کارهای منتخب و پروژه‌های عمومی."
      code="PRJ"
      breadcrumbLabel="پروژه‌ها"
    />
  );
}
