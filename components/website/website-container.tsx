import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

type WebsiteContainerProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  /** Default site max; `wide` for galleries; `narrow` for prose; `content` for ~65ch. */
  width?: "site" | "wide" | "narrow" | "content";
};

const widthClass = {
  site: "max-w-[var(--site-max)]",
  wide: "max-w-[var(--site-max-wide)]",
  narrow: "max-w-3xl",
  content: "max-w-[var(--content-max)]",
} as const;

export function WebsiteContainer({
  children,
  className,
  width = "site",
  ...props
}: WebsiteContainerProps) {
  return (
    <div
      className={cn("mx-auto w-full px-4 sm:px-6 lg:px-8", widthClass[width], className)}
      {...props}
    >
      {children}
    </div>
  );
}
