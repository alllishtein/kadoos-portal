import { WebsitePlaceholderPage } from "@/components/website/website-placeholder-page";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "اخبار",
  description: "اخبار و اطلاع‌رسانی عمومی شرکت.",
  path: "/news",
});

export default function Page() {
  return (
    <WebsitePlaceholderPage
      title="اخبار"
      description="اخبار و اطلاع‌رسانی عمومی شرکت."
      code="NWS"
      breadcrumbLabel="اخبار"
    />
  );
}
