import { WebsitePlaceholderPage } from "@/components/website/website-placeholder-page";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "فرصت‌های همکاری",
  description: "همکاری با گروه مهندسی کادوس — پیش‌درآمد مسیر درخواست.",
  path: "/careers",
});

export default function Page() {
  return (
    <WebsitePlaceholderPage
      title="فرصت‌های همکاری"
      description="همکاری با گروه مهندسی کادوس — پیش‌درآمد مسیر درخواست."
      code="CAR"
      breadcrumbLabel="فرصت‌های همکاری"
    />
  );
}
