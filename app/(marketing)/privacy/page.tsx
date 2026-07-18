import { WebsitePlaceholderPage } from "@/components/website/website-placeholder-page";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "حریم خصوصی",
  description: "اطلاعات مربوط به حریم خصوصی و داده‌های تماس.",
  path: "/privacy",
});

export default function Page() {
  return (
    <WebsitePlaceholderPage
      title="حریم خصوصی"
      description="اطلاعات مربوط به حریم خصوصی و داده‌های تماس."
      code="PRV"
      breadcrumbLabel="حریم خصوصی"
    />
  );
}
