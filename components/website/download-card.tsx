import { WebsiteButton } from "@/components/website/website-button";
import { WebsiteCard } from "@/components/website/website-card";
import type { DownloadItem } from "@/lib/website/downloads-content";
import { cn } from "@/lib/utils/cn";

type DownloadCardProps = {
  item: DownloadItem;
  className?: string;
};

/**
 * Public download teaser — no storage provider integration in Sprint 4.
 */
export function DownloadCard({ item, className }: DownloadCardProps) {
  return (
    <article data-download-slug={item.slug} className={cn("flex h-full flex-col", className)}>
      <WebsiteCard variant="outlined" className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-3">
          <p className="website-eyebrow" data-latin-nums="true">
            {`// ${item.code}`}
          </p>
          <p
            className="website-caption shrink-0 border border-ink/15 px-2 py-0.5 font-mono text-ink"
            data-latin-nums="true"
          >
            {item.fileType}
          </p>
        </div>
        <h3 className="website-h3 mt-3 text-ink">{item.title}</h3>
        <p className="website-small mt-2 flex-1 text-ink-soft">{item.description}</p>
        <dl className="mt-4 flex flex-wrap gap-x-4 gap-y-1 website-caption text-ink-soft">
          <div>
            <dt className="inline">حجم: </dt>
            <dd className="inline" data-latin-nums="true">
              {item.sizeLabel}
            </dd>
          </div>
          <div>
            <dt className="inline">به‌روزرسانی: </dt>
            <dd className="inline" data-latin-nums="true">
              {item.updatedLabel}
            </dd>
          </div>
        </dl>
        <div className="mt-5">
          {item.href ? (
            <WebsiteButton href={item.href} variant="secondary" size="sm">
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
