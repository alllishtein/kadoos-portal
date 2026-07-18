import { WebsiteCard } from "@/components/website/website-card";
import type { CareerBenefitItem } from "@/lib/website/careers-content";
import { cn } from "@/lib/utils/cn";

type CareerBenefitCardProps = {
  item: CareerBenefitItem;
  className?: string;
};

/**
 * Careers benefit teaser — interaction-light card for scanning benefits.
 */
export function CareerBenefitCard({ item, className }: CareerBenefitCardProps) {
  return (
    <WebsiteCard variant="outlined" className={cn("flex h-full flex-col", className)}>
      <p className="website-eyebrow mb-2" data-latin-nums="true">
        {`// ${item.code}`}
      </p>
      <h3 className="website-h3 text-ink">{item.title}</h3>
      <p className="website-small mt-2 text-ink-soft">{item.body}</p>
    </WebsiteCard>
  );
}
