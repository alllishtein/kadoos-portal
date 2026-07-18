import { GalleryPageView } from "@/components/website/gallery/gallery-page-view";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "گالری",
  description:
    "گالری مهندسی گروه کادوس — تصاویر پروژه‌ها، ساخت، تیم و رویدادها.",
  path: "/gallery",
});

/**
 * Website Sprint 4 — Engineering gallery.
 */
export default function GalleryPage() {
  return <GalleryPageView />;
}
