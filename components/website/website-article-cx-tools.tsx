"use client";

import { WebsiteFavoriteButton } from "@/components/website/website-favorite-button";
import { WebsiteRecentlyViewedTracker } from "@/components/website/website-recently-viewed";
import { WebsiteShareCenter } from "@/components/website/website-share-center";

type Props = {
  kind: "blog" | "news";
  slug: string;
  title: string;
  summary: string;
};

/**
 * Client CX tools island for article pages (Sprint 15).
 */
export function WebsiteArticleCxTools({ kind, slug, title, summary }: Props) {
  const href = kind === "blog" ? `/blog/${slug}` : `/news/${slug}`;
  const id = `${kind}:${slug}`;
  const item = { id, kind, title, href };

  return (
    <div className="mt-6 flex flex-col gap-3">
      <WebsiteRecentlyViewedTracker item={item} />
      <div className="flex flex-wrap items-center gap-2">
        <WebsiteFavoriteButton item={item} />
      </div>
      <WebsiteShareCenter title={title} summary={summary} />
    </div>
  );
}
