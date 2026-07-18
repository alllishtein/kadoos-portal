import { WebsitePlaceholderPage } from "@/components/website/website-placeholder-page";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "درباره ما",
  description: "درباره گروه مهندسی کادوس و مسیر حرفه‌ای ما.",
  path: "/about",
});

export default function Page() {
  return (
    <WebsitePlaceholderPage
      title="درباره ما"
      description="درباره گروه مهندسی کادوس و مسیر حرفه‌ای ما."
      code="ABT"
      breadcrumbLabel="درباره ما"
    />
  );
}
