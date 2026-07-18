import { HomePageView } from "@/components/website/home/home-page-view";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "خانه",
  description:
    "گروه مهندسی کادوس — مهندسی، اجرا و مدیریت پروژه. خدمات صنعتی و عمرانی، پروژه‌های منتخب و فرصت همکاری با متخصصان.",
  path: "/",
});

/**
 * Website Sprint 2 — Home page.
 * Section content lives in `lib/website/home-content` (CMS-ready static source).
 */
export default function HomePage() {
  return <HomePageView />;
}
