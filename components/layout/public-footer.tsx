import Link from "next/link";

/**
 * @deprecated Prefer WebsiteFooter via WebsiteShell.
 * Kept as a thin alias so any residual imports remain safe.
 */
export function PublicFooter() {
  return (
    <footer className="mt-auto border-t border-ink/15 pt-4 text-xs text-ink-soft">
      <p className="font-mono tracking-wider" data-latin-nums="true">
        KADOOS ENGINEERING GROUP — PUBLIC SITE
      </p>
      <Link href="/login" className="mt-2 inline-block hover:text-ink">
        ورود به پرتال داخلی
      </Link>
    </footer>
  );
}
