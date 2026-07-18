import { WebsitePlaceholderPage } from "@/components/website/website-placeholder-page";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "تماس با ما",
  description: "راه‌های ارتباط با گروه مهندسی کادوس.",
  path: "/contact",
});

export default function Page() {
  return (
    <WebsitePlaceholderPage
      title="تماس با ما"
      description="راه‌های ارتباط با گروه مهندسی کادوس."
      code="CTC"
      breadcrumbLabel="تماس با ما"
    />
  );
}
