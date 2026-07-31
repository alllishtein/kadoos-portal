import Link from "next/link";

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

import { WebsiteNewsletterForm } from "./website-newsletter-form";
import { WebsiteButton } from "./website-button";
import { WebsiteContainer } from "./website-container";
import { WebsiteReveal } from "./website-reveal";

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <nav aria-label={title}>
      <p className="mb-4 text-sm font-semibold tracking-wide text-ink">{title}</p>
      <ul className="space-y-2.5">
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
 * Marketing footer — public site identity + conversion CTA band.
 * Link columns resolve from CMS Menu Builder with static fallback.
 */
export function WebsiteFooter({
  companyName = "گروه مهندسین کادوس",
  copyright = "© گروه مهندسین کادوس",
  companyLinks = WEBSITE_FOOTER_COMPANY,
  contentLinks = WEBSITE_FOOTER_CONTENT,
  connectLinks = WEBSITE_FOOTER_CONNECT,
  socialLinks = {},
}: WebsiteFooterProps) {
  const socialEntries = Object.entries(socialLinks).filter(
    ([, href]) => typeof href === "string" && href.trim().length > 0,
  );

  return (
    <footer
      className="mt-auto border-t border-ink/15 bg-paper-dim"
      role="contentinfo"
      aria-label="پاورقی وب‌سایت"
    >
      <WebsiteReveal>
        <div className="website-blueprint-panel website-blueprint-panel-animated border-b border-paper/10 text-paper">
          <WebsiteContainer className="flex flex-col gap-6 py-[var(--section-y-sm)] sm:flex-row sm:items-end sm:justify-between sm:gap-10">
            <div className="max-w-xl">
              <p className="website-eyebrow text-line" data-latin-nums="true">
                {websiteConversionCta.cooperate.eyebrow}
              </p>
              <p className="website-h3 mt-3 text-paper">
                {websiteConversionCta.cooperate.title}
              </p>
              <p className="website-small mt-3 max-w-prose text-paper/75">
                {websiteConversionCta.cooperate.description}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <WebsiteButton
                href={websiteConversionCta.cooperate.primary.href}
                variant="signal"
                surface="dark"
              >
                {websiteConversionCta.cooperate.primary.label}
              </WebsiteButton>
              <WebsiteButton
                href="/consultation"
                variant="primary"
                surface="dark"
              >
                درخواست مشاوره مهندسی
              </WebsiteButton>
              <WebsiteButton
                href={websiteConversionCta.contact.primary.href}
                variant="secondary"
                surface="dark"
              >
                {websiteConversionCta.contact.primary.label}
              </WebsiteButton>
            </div>
          </WebsiteContainer>
        </div>
      </WebsiteReveal>

      <WebsiteContainer className="border-b border-ink/10 py-[var(--section-y-sm)]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="max-w-md">
            <p className="website-eyebrow text-ink-soft" data-latin-nums="true">
              {"// NEWSLETTER"}
            </p>
            <p className="website-h3 mt-2 text-ink">خبرنامه عمومی</p>
            <p className="website-small mt-2 text-ink-soft">
              عضویت در فهرست خبرنامه — ارسال‌های آینده از پنل وب‌سایت مدیریت می‌شوند.
            </p>
          </div>
          <div className="w-full max-w-lg rounded-[var(--radius-sm)] border border-ink/15 bg-paper p-4 sm:p-5">
            <WebsiteNewsletterForm source="/footer" surface="light" />
          </div>
        </div>
      </WebsiteContainer>

      <WebsiteContainer className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="website-eyebrow mb-3 text-line" data-latin-nums="true">
            {"// KDS-PUBLIC"}
          </p>
          <p className="text-base font-bold text-ink">{companyName}</p>
          <p className="website-small mt-3 max-w-xs text-ink-soft">
            چهرهٔ عمومی شرکت مهندسی کادوس — معرفی خدمات، پروژه‌ها و فرصت‌های همکاری.
          </p>
          <address className="website-small mt-4 max-w-xs not-italic text-ink-soft">
            <p>{COMPANY_ADDRESS_FA}</p>
            <p className="mt-2 flex flex-col gap-1" data-latin-nums="true">
              {COMPANY_PHONES.map((phone) => (
                <a
                  key={phone.id}
                  href={`tel:${phone.tel}`}
                  className="text-blueprint underline-offset-2 hover:underline"
                >
                  {phone.display}
                </a>
              ))}
            </p>
          </address>
          <p
            className="mt-6 font-mono text-[10px] tracking-wider text-ink-soft"
            data-latin-nums="true"
          >
            KADOOS ENGINEERING GROUP — PUBLIC SITE
          </p>
          {socialEntries.length > 0 ? (
            <ul className="mt-4 flex flex-wrap gap-3">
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

        <FooterColumn title="شرکت" links={companyLinks} />
        <FooterColumn title="فرصت‌ها و محتوا" links={contentLinks} />
        <FooterColumn title="ارتباط" links={connectLinks} />
      </WebsiteContainer>

      <div className="border-t border-ink/10">
        <WebsiteContainer className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="website-caption">{copyright}</p>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/site-search"
              className="website-caption text-ink-soft underline-offset-2 hover:text-ink hover:underline"
            >
              جستجوی وب‌سایت
            </Link>
            <Link
              href="/login"
              className="website-caption text-ink-soft underline-offset-2 hover:text-ink hover:underline"
            >
              ورود به پرتال داخلی
            </Link>
          </div>
        </WebsiteContainer>
      </div>
    </footer>
  );
}
