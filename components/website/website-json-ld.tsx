import { cn } from "@/lib/utils/cn";

type WebsiteJsonLdProps = {
  data: Record<string, unknown> | Record<string, unknown>[];
  className?: string;
};

/**
 * Safe JSON-LD script for marketing pages (Server Component friendly).
 */
export function WebsiteJsonLd({ data, className }: WebsiteJsonLdProps) {
  const payload = Array.isArray(data) ? data : [data];
  return (
    <script
      type="application/ld+json"
      className={cn(className)}
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload.length === 1 ? payload[0] : payload) }}
    />
  );
}
