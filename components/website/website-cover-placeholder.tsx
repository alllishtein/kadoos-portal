import { cn } from "@/lib/utils/cn";

import { WebsiteImage } from "./website-image";

type WebsiteCoverPlaceholderProps = {
  label: string;
  code?: string;
  className?: string;
  /** CMS media URL — when set, renders optimized image instead of placeholder */
  imageUrl?: string | null;
  priority?: boolean;
};

/**
 * Editorial cover — next/image when CMS media is present, else blueprint placeholder.
 */
export function WebsiteCoverPlaceholder({
  label,
  code,
  className,
  imageUrl,
  priority = false,
}: WebsiteCoverPlaceholderProps) {
  if (imageUrl) {
    return (
      <div
        className={cn(
          "relative aspect-[16/9] w-full overflow-hidden border border-ink/15",
          className,
        )}
      >
        <WebsiteImage
          src={imageUrl}
          alt={label}
          fill
          priority={priority}
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 960px"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex aspect-[16/9] items-center justify-center border border-dashed border-ink/20 bg-paper-dim",
        className,
      )}
      role="img"
      aria-label={label}
    >
      <div className="px-4 text-center">
        {code ? (
          <p className="website-eyebrow text-ink-soft" data-latin-nums="true">
            {`// ${code}`}
          </p>
        ) : (
          <p className="website-eyebrow text-ink-soft" data-latin-nums="true">
            {"// COVER"}
          </p>
        )}
        <p className="website-caption mt-2 text-ink-soft">{label}</p>
      </div>
    </div>
  );
}
