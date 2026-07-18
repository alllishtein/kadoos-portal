import type { HomeStatItem } from "@/lib/website/home-content";
import { WebsiteStatsGrid } from "@/components/website/website-stats-grid";

type HomeStatsGridProps = {
  items: HomeStatItem[];
  className?: string;
};

/**
 * Home editorial statistics — thin wrapper over shared WebsiteStatsGrid.
 */
export function HomeStatsGrid({ items, className }: HomeStatsGridProps) {
  return <WebsiteStatsGrid items={items} className={className} surface="dark" />;
}
