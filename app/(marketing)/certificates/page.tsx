import { WebsitePlaceholderPage } from "@/components/website/website-placeholder-page";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "گواهینامه‌ها",
  description: "مجوزها و گواهینامه‌های حرفه‌ای.",
  path: "/certificates",
});

export default function Page() {
  return (
    <WebsitePlaceholderPage
      title="گواهینامه‌ها"
      description="مجوزها و گواهینامه‌های حرفه‌ای."
      code="CRT"
      breadcrumbLabel="گواهینامه‌ها"
    />
  );
}
