import { ServiceIcon } from "@/components/website/service-icon";
import { WebsiteButton } from "@/components/website/website-button";
import { WebsiteCard } from "@/components/website/website-card";
import { WebsiteServiceCompareToggle } from "@/components/website/website-service-compare-toggle";
import type { WebsiteServiceItem } from "@/lib/website/services-content";
import { cn } from "@/lib/utils/cn";

type WebsiteServiceCardProps = {
  service: WebsiteServiceItem;
  className?: string;
  /**
   * When true, card links to `/services/[slug]`.
   * Reserved for a later sprint — keep false for now.
   */
  linkToDetail?: boolean;
};

/**
 * Service teaser card — icon, summary, CTA, slug-ready.
 * Does not mount `/services/[slug]` until that route exists.
 */
export function WebsiteServiceCard({
  service,
  className,
  linkToDetail = false,
}: WebsiteServiceCardProps) {
  const body = (
    <>
      <div className="mb-4 text-blueprint">
        <ServiceIcon id={service.icon} />
      </div>
      <p className="website-eyebrow mb-2" data-latin-nums="true">
        {`// ${service.code}`}
      </p>
      <h3 className="website-h3 text-ink">{service.title}</h3>
      <p className="website-small mt-2 flex-1 text-ink-soft">{service.summary}</p>
      <div className="mt-4">
        <WebsiteServiceCompareToggle slug={service.slug} />
      </div>
      <div className="mt-3">
        <WebsiteButton href={service.cta.href} variant="secondary" size="sm">
          {service.cta.label}
        </WebsiteButton>
      </div>
    </>
  );

  if (linkToDetail) {
    return (
      <WebsiteCard
        href={`/services/${service.slug}`}
        variant="interactive"
        className={cn("flex h-full flex-col", className)}
      >
        {body}
      </WebsiteCard>
    );
  }

  return (
    <article
      className={cn("flex h-full flex-col", className)}
      data-service-slug={service.slug}
      id={service.slug}
    >
      <WebsiteCard variant="outlined" className="flex h-full flex-col">
        {body}
      </WebsiteCard>
    </article>
  );
}
