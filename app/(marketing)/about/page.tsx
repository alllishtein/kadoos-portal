import { AboutPageView } from "@/components/website/about/about-page-view";
import { buildCmsMetadata } from "@/lib/services/website/seo-loader";

export async function generateMetadata() {
  return buildCmsMetadata({
    pageSlug: "about",
    title: "درباره ما",
    description:
      "درباره گروه مهندسین کادوس — داستان شرکت، تاریخچه، ماموریت، چشم‌انداز، ارزش‌ها و فلسفهٔ مهندسی.",
    path: "/about",
  });
}

/**
 * About — CMS-driven via about-loader (static fallback).
 */
export default function AboutPage() {
  return <AboutPageView />;
}
