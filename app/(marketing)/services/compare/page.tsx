import { WebsiteServiceCompareView } from "@/components/website/website-service-compare-view";
import { getServicesContent } from "@/lib/services/website/services-loader";
import { buildCmsMetadata } from "@/lib/services/website/seo-loader";

export async function generateMetadata() {
  return buildCmsMetadata({
    title: "مقایسه خدمات",
    description: "مقایسه خدمات مهندسی کادوس — انتخاب آگاهانه مسیر همکاری.",
    path: "/services/compare",
    noIndex: true,
    robotsFollow: true,
  });
}

type Props = {
  searchParams: Promise<{ ids?: string }>;
};

export default async function ServiceComparePage({ searchParams }: Props) {
  const params = await searchParams;
  const ids = (params.ids ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const content = await getServicesContent();

  return (
    <WebsiteServiceCompareView
      services={content.services}
      selectedSlugs={ids}
    />
  );
}
