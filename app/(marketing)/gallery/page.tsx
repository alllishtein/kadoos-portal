import { WebsitePlaceholderPage } from "@/components/website/website-placeholder-page";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "گالری",
  description: "تصاویر پروژه‌ها و فضای کاری.",
  path: "/gallery",
});

export default function Page() {
  return (
    <WebsitePlaceholderPage
      title="گالری"
      description="تصاویر پروژه‌ها و فضای کاری."
      code="GAL"
      breadcrumbLabel="گالری"
    />
  );
}
