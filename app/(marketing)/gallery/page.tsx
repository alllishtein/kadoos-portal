import { GalleryPageView } from "@/components/website/gallery/gallery-page-view";
import { buildCmsMetadata } from "@/lib/services/website/seo-loader";

export async function generateMetadata() {
  return buildCmsMetadata({
    pageSlug: "gallery",
    title: "گالری",
    description:
      "گالری مهندسی گروه کادوس — تصاویر پروژه‌ها، ساخت، تیم و رویدادها.",
    path: "/gallery",
  });
}

/**
 * Website Sprint 4 — Engineering gallery.
 */
export default function GalleryPage() {
  return <GalleryPageView />;
}
