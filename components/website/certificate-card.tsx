import { WebsiteButton } from "@/components/website/website-button";
import { WebsiteCard } from "@/components/website/website-card";
import { WebsiteImage } from "@/components/website/website-image";
import type { CertificateItem } from "@/lib/website/certificates-content";
import { cn } from "@/lib/utils/cn";

type CertificateCardProps = {
  item: CertificateItem;
  className?: string;
};

/**
 * Certificate / license card with thumbnail + download placeholders.
 * No private storage — public CMS media later.
 */
export function CertificateCard({ item, className }: CertificateCardProps) {
  return (
    <article data-certificate-slug={item.slug} className={cn("flex h-full flex-col", className)}>
      <WebsiteCard variant="outlined" className="flex h-full flex-col">
        <div
          className="relative mb-4 flex aspect-[4/3] items-center justify-center overflow-hidden border border-dashed border-ink/20 bg-paper-dim"
          aria-hidden={!item.previewImageUrl}
        >
          {item.previewImageUrl ? (
            <div className="relative h-full w-full">
              <WebsiteImage
                src={item.previewImageUrl}
                alt={item.thumbnailLabel}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
            </div>
          ) : (
            <div className="text-center">
              <p className="website-eyebrow text-ink-soft" data-latin-nums="true">
                {"// THUMB"}
              </p>
              <p className="website-caption mt-2 text-ink-soft">{item.thumbnailLabel}</p>
            </div>
          )}
        </div>
        <p className="website-eyebrow mb-2" data-latin-nums="true">
          {`// ${item.code}`}
        </p>
        <h3 className="website-h3 text-ink">{item.title}</h3>
        <p className="website-caption mt-2 text-line">
          {item.issuer}
          <span className="mx-2 text-ink/30" aria-hidden>
            ·
          </span>
          <span data-latin-nums="true">{item.yearLabel}</span>
        </p>
        <p className="website-small mt-3 flex-1 text-ink-soft">{item.summary}</p>
        <div className="mt-5">
          {item.downloadHref ? (
            <WebsiteButton href={item.downloadHref} variant="secondary" size="sm">
              دانلود
            </WebsiteButton>
          ) : (
            <WebsiteButton
              type="button"
              variant="ghost"
              size="sm"
              disabled
              aria-label={`دانلود ${item.title} به‌زودی`}
            >
              دانلود به‌زودی
            </WebsiteButton>
          )}
        </div>
      </WebsiteCard>
    </article>
  );
}
