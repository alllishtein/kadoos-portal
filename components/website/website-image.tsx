import Image, { type ImageProps } from "next/image";

import { cn } from "@/lib/utils/cn";

type WebsiteImageProps = Omit<ImageProps, "alt"> & {
  alt: string;
  /** Prefer lazy for below-fold; eager for LCP covers */
  priority?: boolean;
};

/**
 * Marketing image — next/image with WebP/AVIF (via next.config),
 * responsive sizes, and lazy loading by default.
 */
export function WebsiteImage({
  alt,
  className,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 800px",
  priority = false,
  loading,
  ...rest
}: WebsiteImageProps) {
  return (
    <Image
      alt={alt}
      className={cn(className)}
      sizes={sizes}
      priority={priority}
      loading={priority ? undefined : (loading ?? "lazy")}
      decoding="async"
      {...rest}
    />
  );
}
