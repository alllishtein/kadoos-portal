import { ProjectsPageView } from "@/components/website/projects/projects-page-view";
import { buildCmsMetadata } from "@/lib/services/website/seo-loader";

export async function generateMetadata() {
  return buildCmsMetadata({
    pageSlug: "projects",
    title: "پروژه‌ها",
    description:
      "نمونه پروژه‌های عمومی گروه مهندسین کادوس — پورتفolio تحریریه‌ای (جدا از پروژه‌های ERP).",
    path: "/projects",
  });
}

/**
 * Projects portfolio — CMS editorial only (never ERP Project).
 */
export default function ProjectsPage() {
  return <ProjectsPageView />;
}
