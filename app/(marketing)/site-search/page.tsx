import { WebsitePlaceholderPage } from "@/components/website/website-placeholder-page";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "جستجو",
  description: "جستجوی محتوای وب‌سایت عمومی.",
  path: "/site-search",
});

export default function Page() {
  return (
    <WebsitePlaceholderPage
      title="جستجو"
      description="جستجوی محتوای وب‌سایت عمومی."
      code="SRC"
      breadcrumbLabel="جستجو"
    />
  );
}
