import { cn } from "@/lib/utils/cn";

type WebsiteCoverPlaceholderProps = {
  label: string;
  code?: string;
  className?: string;
  /** CMS media URL — when set, renders image instead of placeholder */
  imageUrl?: string | null;
};

/**
 * Editorial cover placeholder until CMS public media is wired.
 */
export function WebsiteCoverPlaceholder({
  label,
  code,
  className,
  imageUrl,
}: WebsiteCoverPlaceholderProps) {
  if (imageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- CMS media served via API route
      <img
        src={imageUrl}
        alt={label}
        className={cn(
          "aspect-[16/9] w-full border border-ink/15 object-cover",
          className,
        )}
      />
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
