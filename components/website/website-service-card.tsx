import Link from "next/link";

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
  const staticBody = (
    <>
      <div className="mb-4 text-blueprint">
        <ServiceIcon id={service.icon} />
      </div>
      <p className="website-eyebrow mb-2" data-latin-nums="true">
        {`// ${service.code}`}
      </p>
      <h3 className="website-h3 text-ink">{service.title}</h3>
      <p className="website-small mt-2 flex-1 text-ink-soft">{service.summary}</p>
    </>
  );

  const actions = (
    <>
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
    // Stretched detail link + raised actions — avoids nested <a>/<button> in <a>.
    return (
      <WebsiteCard
        variant="interactive"
        className={cn("relative flex h-full flex-col", className)}
      >
        <Link
          href={`/services/${service.slug}`}
          className="absolute inset-0 z-0 rounded-[inherit]"
          aria-label={service.title}
        />
        <div className="pointer-events-none flex flex-1 flex-col">
          {staticBody}
        </div>
        <div className="relative z-10">{actions}</div>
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
        {staticBody}
        {actions}
      </WebsiteCard>
    </article>
  );
}
