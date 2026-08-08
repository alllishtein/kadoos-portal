"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  COMPANY_ADDRESS_FA,
  COMPANY_PHONES,
} from "@/lib/constants/company";
import type { PublicNavLink } from "@/lib/services/website/menu-loader";
import {
  WEBSITE_FOOTER_COMPANY,
  WEBSITE_FOOTER_CONNECT,
  WEBSITE_FOOTER_CONTENT,
} from "@/lib/website/nav";
import { websiteConversionCta } from "@/lib/website/cta-content";
import { cn } from "@/lib/utils/cn";

import { WebsiteNewsletterForm } from "./website-newsletter-form";
import { WebsiteButton } from "./website-button";
import { WebsiteContainer } from "./website-container";
import { WebsiteReveal } from "./website-reveal";

function FooterColumn({
  index,
  title,
  links,
}: {
  index: string;
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <nav aria-label={title} className="min-w-0">
      <p
        className="mb-1 font-mono text-[10px] tracking-[0.18em] text-line"
        data-latin-nums="true"
      >
        {index}
      </p>
      <p className="mb-4 text-sm font-semibold text-ink">{title}</p>
      <ul className="space-y-2.5 border-s border-ink/10 ps-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="website-small text-ink-soft transition-colors duration-[var(--motion-fast)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

type WebsiteFooterProps = {
  companyName?: string;
  copyright?: string;
  companyLinks?: PublicNavLink[];
  contentLinks?: PublicNavLink[];
  connectLinks?: PublicNavLink[];
  socialLinks?: Record<string, string>;
};

/**
 * Marketing footer — Title Block CTA masthead on `/` only;
 * refined index dock (brand / links / legal) on all marketing pages.
 */
export function WebsiteFooter({
  companyName = "گروه مهندسین کادوس",
  copyright = "© گروه مهندسین کادوس",
  companyLinks = WEBSITE_FOOTER_COMPANY,
  contentLinks = WEBSITE_FOOTER_CONTENT,
  connectLinks = WEBSITE_FOOTER_CONNECT,
  socialLinks = {},
}: WebsiteFooterProps) {
  const pathname = usePathname() ?? "/";
  const showConversion = pathname === "/";

  const socialEntries = Object.entries(socialLinks).filter(
    ([, href]) => typeof href === "string" && href.trim().length > 0,
  );

  return (
    <footer
      className="mt-auto"
      role="contentinfo"
      aria-label="پاورقی وب‌سایت"
    >
      {showConversion ? (
        <WebsiteReveal>
          <div
            className="website-footer-title-block website-footer-title-block-animated relative overflow-hidden border-t-2 border-t-signal text-paper"
            aria-labelledby="footer-conversion-title"
          >
            <WebsiteContainer className="relative py-[var(--section-y)] lg:py-[var(--section-y-lg)]">
              <div
                className="pointer-events-none absolute inset-3 border border-dashed border-paper/25 sm:inset-4 lg:inset-5"
                aria-hidden
              />
              <p
                className="pointer-events-none absolute end-4 top-4 font-mono text-[10px] tracking-[0.18em] text-paper/45 sm:end-6 sm:top-6"
                aria-hidden
                data-latin-nums="true"
              >
                {"// FOOTER · KDS-PUBLIC"}
              </p>

              <div className="relative grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(16rem,22rem)] lg:items-stretch lg:gap-12">
                <div className="flex flex-col justify-center pe-1 pt-4 sm:pt-2">
                  <p
                    className="website-eyebrow text-signal"
                    data-latin-nums="true"
                  >
                    {websiteConversionCta.cooperate.eyebrow}
                  </p>
                  <h2
                    id="footer-conversion-title"
                    className="website-display mt-4 max-w-[16ch] text-balance text-paper"
                  >
                    {websiteConversionCta.cooperate.title}
                  </h2>
                  <p className="website-body mt-4 max-w-prose text-paper/75">
                    {websiteConversionCta.cooperate.description}
                  </p>
                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <WebsiteButton
                      href={websiteConversionCta.cooperate.primary.href}
                      variant="signal"
                      surface="dark"
                      size="lg"
                    >
                      {websiteConversionCta.cooperate.primary.label}
                    </WebsiteButton>
                    <WebsiteButton
                      href="/consultation"
                      variant="primary"
                      surface="dark"
                      size="lg"
                    >
                      درخواست مشاوره مهندسی
                    </WebsiteButton>
                  </div>
                  <p className="mt-5">
                    <Link
                      href={websiteConversionCta.contact.primary.href}
                      className="website-small text-paper/70 underline-offset-4 transition-colors duration-[var(--motion-fast)] hover:text-paper hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
                    >
                      {websiteConversionCta.contact.primary.label} →
                    </Link>
                  </p>
                </div>

                <aside
                  className="flex flex-col justify-center border border-paper/25 bg-blueprint/80 p-5 sm:p-6"
                  aria-label="خبرنامه"
                >
                  <p
                    className="font-mono text-[10px] tracking-[0.18em] text-signal"
                    data-latin-nums="true"
                  >
                    {"// REV · NEWSLETTER"}
                  </p>
                  <p className="website-h3 mt-3 text-paper">خبرنامه عمومی</p>
                  <p className="website-small mt-2 text-paper/70">
                    عضویت در فهرست خبرنامه — ارسال‌های آینده از پنل وب‌سایت
                    مدیریت می‌شوند.
                  </p>
                  <div className="mt-5">
                    <WebsiteNewsletterForm source="/footer" surface="dark" />
                  </div>
                </aside>
              </div>
            </WebsiteContainer>
          </div>
        </WebsiteReveal>
      ) : null}

      {/* Index dock — brand + nav + legal */}
      <div
        className={cn(
          "bg-paper-dim",
          showConversion
            ? "border-t border-ink/10"
            : "border-t-2 border-t-signal",
        )}
      >
        <WebsiteContainer className="py-10 lg:py-12">
          <div className="grid gap-10 lg:grid-cols-[minmax(14rem,1.15fr)_minmax(0,2.2fr)] lg:gap-14">
            {/* Brand block */}
            <div className="max-w-sm">
              <p
                className="font-mono text-[10px] tracking-[0.2em] text-blueprint"
                data-latin-nums="true"
              >
                {"// KDS-PUBLIC"}
              </p>
              <p className="mt-3 text-lg font-bold tracking-tight text-ink">
                {companyName}
              </p>
              <p className="website-small mt-3 text-ink-soft">
                چهرهٔ عمومی گروه مهندسین کادوس — معرفی خدمات، پروژه‌ها و
                فرصت‌های همکاری.
              </p>
              <address className="mt-5 not-italic">
                <p className="website-small text-ink-soft">{COMPANY_ADDRESS_FA}</p>
                <p
                  className="mt-3 flex flex-wrap gap-x-4 gap-y-1"
                  data-latin-nums="true"
                >
                  {COMPANY_PHONES.map((phone) => (
                    <a
                      key={phone.id}
                      href={`tel:${phone.tel}`}
                      className="website-small font-medium text-blueprint underline-offset-2 hover:underline"
                    >
                      {phone.display}
                    </a>
                  ))}
                </p>
              </address>
              {socialEntries.length > 0 ? (
                <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2">
                  {socialEntries.map(([label, href]) => (
                    <li key={label}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="website-small text-ink-soft underline-offset-2 hover:text-ink hover:underline"
                      >
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            {/* Link index */}
            <div className="grid gap-8 sm:grid-cols-3 sm:gap-6 lg:gap-8">
              <FooterColumn
                index="01"
                title="شرکت"
                links={companyLinks}
              />
              <FooterColumn
                index="02"
                title="فرصت‌ها و محتوا"
                links={contentLinks}
              />
              <FooterColumn
                index="03"
                title="ارتباط"
                links={connectLinks}
              />
            </div>
          </div>
        </WebsiteContainer>

        <div className="border-t border-ink/15 bg-paper">
          <WebsiteContainer className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-3">
              <p className="website-caption text-ink-soft">{copyright}</p>
              <span
                className="hidden text-ink/20 sm:inline"
                aria-hidden
              >
                ·
              </span>
              <p
                className="font-mono text-[10px] tracking-wider text-ink-soft"
                data-latin-nums="true"
              >
                KADOOS ENGINEERING GROUP — PUBLIC SITE
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link
                href="/site-search"
                className="website-caption text-ink-soft underline-offset-2 hover:text-ink hover:underline"
              >
                جستجوی وب‌سایت
              </Link>
              <Link
                href="/login"
                className="website-caption font-medium text-blueprint underline-offset-2 hover:underline"
              >
                ورود به پرتال داخلی
              </Link>
            </div>
          </WebsiteContainer>
        </div>
      </div>
    </footer>
  );
}
