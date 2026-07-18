import { WebsitePlaceholderPage } from "@/components/website/website-placeholder-page";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "شرایط استفاده",
  description: "شرایط استفاده از وب‌سایت.",
  path: "/terms",
});

export default function Page() {
  return (
    <WebsitePlaceholderPage
      title="شرایط استفاده"
      description="شرایط استفاده از وب‌سایت."
      code="TRM"
      breadcrumbLabel="شرایط استفاده"
    />
  );
}
