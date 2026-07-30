import { HomePageView } from "@/components/website/home/home-page-view";
import { buildCmsMetadata } from "@/lib/services/website/seo-loader";

export async function generateMetadata() {
  return buildCmsMetadata({
    pageSlug: "home",
    title: "خانه",
    description:
      "گروه مهندسین کادوس — مهندسی، اجرا و مدیریت پروژه. خدمات صنعتی و عمرانی، پروژه‌های منتخب و فرصت همکاری با متخصصان.",
    path: "/",
  });
}

/**
 * Website home — CMS-driven via homepage-loader (static fallback).
 */
export default function HomePage() {
  return <HomePageView />;
}
