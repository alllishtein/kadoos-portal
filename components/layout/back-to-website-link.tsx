import Link from "next/link";

import { cn } from "@/lib/utils/cn";

type BackToWebsiteLinkProps = {
  className?: string;
  variant?: "sidebar" | "header";
};

/** Leave the app shell and return to the public marketing site (session stays active). */
export function BackToWebsiteLink({
  className,
  variant = "sidebar",
}: BackToWebsiteLinkProps) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center justify-center gap-2 border text-sm transition-colors",
        variant === "sidebar" &&
          "w-full border-ink/20 bg-paper-dim px-3 py-2.5 text-ink hover:border-ink/35 hover:bg-paper",
        variant === "header" &&
          "border-ink/20 px-3 py-1.5 text-ink-soft hover:border-ink/35 hover:text-ink",
        className,
      )}
    >
      <span aria-hidden>←</span>
      <span>بازگشت به سایت اصلی</span>
    </Link>
  );
}
