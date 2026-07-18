import Link from "next/link";

import {
  WEBSITE_FOOTER_COMPANY,
  WEBSITE_FOOTER_CONNECT,
  WEBSITE_FOOTER_CONTENT,
} from "@/lib/website/nav";

import { WebsiteContainer } from "./website-container";

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <p className="mb-3 text-sm font-semibold text-ink">{title}</p>
      <ul className="space-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="website-small text-ink-soft hover:text-ink"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Marketing footer — public site identity (not “INTERNAL PORTAL”).
 */
export function WebsiteFooter() {
  return (
    <footer className="mt-auto border-t border-ink/15 bg-paper-dim">
      <WebsiteContainer className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="website-eyebrow mb-3 text-line" data-latin-nums="true">
            {"// KDS-PUBLIC"}
          </p>
          <p className="text-base font-bold text-ink">گروه مهندسی کادوس</p>
          <p className="website-small mt-3 max-w-xs text-ink-soft">
            چهرهٔ عمومی شرکت مهندسی کادوس — معرفی خدمات، پروژه‌ها و فرصت‌های همکاری.
          </p>
          <p
            className="mt-6 font-mono text-[10px] tracking-wider text-ink-soft"
            data-latin-nums="true"
          >
            KADOOS ENGINEERING GROUP — PUBLIC SITE
          </p>
        </div>

        <FooterColumn title="شرکت" links={WEBSITE_FOOTER_COMPANY} />
        <FooterColumn title="فرصت‌ها و محتوا" links={WEBSITE_FOOTER_CONTENT} />
        <FooterColumn title="ارتباط" links={WEBSITE_FOOTER_CONNECT} />
      </WebsiteContainer>

      <div className="border-t border-ink/10">
        <WebsiteContainer className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="website-caption">
            © گروه مهندسی کادوس
          </p>
          <Link
            href="/login"
            className="website-caption text-ink-soft underline-offset-2 hover:text-ink hover:underline"
          >
            ورود به پرتال داخلی
          </Link>
        </WebsiteContainer>
      </div>
    </footer>
  );
}
