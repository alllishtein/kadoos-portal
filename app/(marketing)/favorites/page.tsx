import { WebsiteFavoritesPageView } from "@/components/website/website-favorites-page";
import { WebsiteRecentlyViewedList } from "@/components/website/website-recently-viewed";
import { buildCmsMetadata } from "@/lib/services/website/seo-loader";

export async function generateMetadata() {
  return buildCmsMetadata({
    title: "علاقه‌مندی‌ها",
    description: "محتوای ذخیره‌شده و مقایسه خدمات روی دستگاه شما.",
    path: "/favorites",
    noIndex: true,
    robotsFollow: true,
  });
}

export default function FavoritesPage() {
  return (
    <>
      <WebsiteFavoritesPageView />
      <div className="mx-auto max-w-[var(--site-max)] px-4 pb-12 sm:px-6">
        <WebsiteRecentlyViewedList />
      </div>
    </>
  );
}
