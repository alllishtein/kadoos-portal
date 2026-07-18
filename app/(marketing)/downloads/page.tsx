import { WebsitePlaceholderPage } from "@/components/website/website-placeholder-page";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "دانلودها",
  description: "فایل‌ها و مدارک قابل دریافت عمومی.",
  path: "/downloads",
});

export default function Page() {
  return (
    <WebsitePlaceholderPage
      title="دانلودها"
      description="فایل‌ها و مدارک قابل دریافت عمومی."
      code="DL"
      breadcrumbLabel="دانلودها"
    />
  );
}
