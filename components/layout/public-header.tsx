import Link from "next/link";

import { CompanyLogo } from "@/components/brand/company-logo";

/**
 * @deprecated Prefer WebsiteHeader via WebsiteShell.
 * Kept as a thin alias so any residual imports remain safe.
 */
export function PublicHeader() {
  return (
    <header className="flex items-center justify-between border-b border-ink/15 pb-4">
      <CompanyLogo href="/" showName />
      <Link
        href="/login"
        className="border border-ink/25 px-3 py-1.5 text-sm text-ink hover:bg-paper-dim"
      >
        ورود
      </Link>
    </header>
  );
}
