import { WebsitePlaceholderPage } from "@/components/website/website-placeholder-page";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "پرسش‌های متداول",
  description: "پاسخ به پرسش‌های رایج بازدیدکنندگان.",
  path: "/faq",
});

export default function Page() {
  return (
    <WebsitePlaceholderPage
      title="پرسش‌های متداول"
      description="پاسخ به پرسش‌های رایج بازدیدکنندگان."
      code="FAQ"
      breadcrumbLabel="پرسش‌های متداول"
    />
  );
}
