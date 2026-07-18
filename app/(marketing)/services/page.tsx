import { WebsitePlaceholderPage } from "@/components/website/website-placeholder-page";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "خدمات",
  description: "معرفی خدمات مهندسی گروه کادوس.",
  path: "/services",
});

export default function Page() {
  return (
    <WebsitePlaceholderPage
      title="خدمات"
      description="معرفی خدمات مهندسی گروه کادوس."
      code="SVC"
      breadcrumbLabel="خدمات"
    />
  );
}
