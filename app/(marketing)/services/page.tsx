import { ServicesPageView } from "@/components/website/services/services-page-view";
import { buildCmsMetadata } from "@/lib/services/website/seo-loader";

export async function generateMetadata() {
  return buildCmsMetadata({
    pageSlug: "services",
    title: "خدمات",
    description:
      "خدمات مهندسی، اجرا و مدیریت پروژه گروه مهندسین کادوس — کاتالوگ خدمات عمومی.",
    path: "/services",
  });
}

/**
 * Services — CMS-driven via services-loader (static fallback).
 */
export default function ServicesPage() {
  return <ServicesPageView />;
}
