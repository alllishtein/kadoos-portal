import { ServicesPageView } from "@/components/website/services/services-page-view";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "خدمات",
  description:
    "خدمات مهندسی گروه کادوس — EPC، ساخت صنعتی، عمران، مکانیک، برق، نفت و گاز، مدیریت پروژه و مشاوره.",
  path: "/services",
});

/**
 * Website Sprint 3 — Services index.
 * Content: `lib/website/services-content` (CMS-ready; `/services/[slug]` later).
 */
export default function ServicesPage() {
  return <ServicesPageView />;
}
