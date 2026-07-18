import { ProjectsPageView } from "@/components/website/projects/projects-page-view";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "پروژه‌ها",
  description:
    "پورتفولیو عمومی پروژه‌های منتخب گروه مهندسی کادوس — نمونه‌کارهای صنعتی، ساختمانی، زیربنایی و انرژی.",
  path: "/projects",
});

/**
 * Website Sprint 3 — Public projects portfolio.
 * Content: `lib/website/projects-content` (editorial only; never ERP Project).
 */
export default function ProjectsPage() {
  return <ProjectsPageView />;
}
