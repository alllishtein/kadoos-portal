import { WebsiteButton } from "@/components/website/website-button";
import { WebsiteCtaGroup, type WebsiteCtaItem } from "@/components/website/website-hero";
import { WebsiteSection } from "@/components/website/website-section";
import { cn } from "@/lib/utils/cn";

type WebsiteConversionBandProps = {
  eyebrow: string;
  title: string;
  description: string;
  ctas: WebsiteCtaItem[];
  tone?: "blueprint" | "blueprint-animated" | "paper";
  className?: string;
  size?: "md" | "lg";
};

/**
 * Reusable conversion band for page footers and shared CTAs.
 */
export function WebsiteConversionBand({
  eyebrow,
  title,
  description,
  ctas,
  tone = "blueprint-animated",
  className,
  size = "lg",
}: WebsiteConversionBandProps) {
  return (
    <WebsiteSection
      eyebrow={eyebrow}
      title={title}
      description={description}
      tone={tone}
      size={size}
      className={className}
    >
      <WebsiteCtaGroup
        surface={tone.startsWith("blueprint") ? "dark" : "default"}
        items={ctas}
      />
    </WebsiteSection>
  );
}

type WebsiteInlineCtaProps = {
  title: string;
  description?: string;
  primary: { href: string; label: string };
  secondary?: { href: string; label: string };
  className?: string;
};

/**
 * Compact in-content conversion strip (e.g. end of article / service block).
 */
export function WebsiteInlineCta({
  title,
  description,
  primary,
  secondary,
  className,
}: WebsiteInlineCtaProps) {
  return (
    <aside
      className={cn(
        "border border-ink/15 bg-paper-dim p-5 sm:p-6",
        className,
      )}
    >
      <h2 className="website-h3 text-ink">{title}</h2>
      {description ? (
        <p className="website-small mt-2 text-ink-soft">{description}</p>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-3">
        <WebsiteButton href={primary.href} variant="signal" size="sm">
          {primary.label}
        </WebsiteButton>
        {secondary ? (
          <WebsiteButton href={secondary.href} variant="secondary" size="sm">
            {secondary.label}
          </WebsiteButton>
        ) : null}
      </div>
    </aside>
  );
}
