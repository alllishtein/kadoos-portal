import { AboutPageView } from "@/components/website/about/about-page-view";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "درباره ما",
  description:
    "درباره گروه مهندسی کادوس — داستان شرکت، تاریخچه، ماموریت، چشم‌انداز، ارزش‌ها و فلسفهٔ مهندسی.",
  path: "/about",
});

/**
 * Website Sprint 3 — About page.
 * Content: `lib/website/about-content` (CMS-ready static source).
 */
export default function AboutPage() {
  return <AboutPageView />;
}
