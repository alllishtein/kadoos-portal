import { WebsiteButton } from "@/components/website/website-button";
import { WebsiteCard } from "@/components/website/website-card";
import type { ContactCardItem } from "@/lib/website/contact-content";
import { cn } from "@/lib/utils/cn";

type ContactCardProps = {
  item: ContactCardItem;
  className?: string;
};

/**
 * Contact inquiry pathway card — CTA only, no form backend.
 */
export function ContactCard({ item, className }: ContactCardProps) {
  return (
    <WebsiteCard variant="outlined" className={cn("flex h-full flex-col", className)}>
      <p className="website-eyebrow mb-2" data-latin-nums="true">
        {`// ${item.code}`}
      </p>
      <h3 className="website-h3 text-ink">{item.title}</h3>
      <p className="website-small mt-2 flex-1 text-ink-soft">{item.description}</p>
      <div className="mt-5">
        <WebsiteButton href={item.cta.href} variant="secondary" size="sm">
          {item.cta.label}
        </WebsiteButton>
      </div>
    </WebsiteCard>
  );
}
