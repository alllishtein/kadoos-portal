import type { Metadata } from "next";

const SITE_NAME = "گروه مهندسی کادوس";
const DEFAULT_DESCRIPTION =
  "وب‌سایت رسمی گروه مهندسی کادوس — خدمات مهندسی، پروژه‌ها، فرصت‌های همکاری و ارتباط با ما.";

export type WebsitePageMetaInput = {
  title: string;
  description?: string;
  path?: string;
  noIndex?: boolean;
};

/**
 * Build page Metadata for marketing routes.
 * Extend later with Open Graph images and CMS-driven fields.
 */
export function buildWebsiteMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path,
  noIndex = false,
}: WebsitePageMetaInput): Metadata {
  const canonical = path ? path : undefined;

  return {
    title,
    description,
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      locale: "fa_IR",
      type: "website",
      siteName: SITE_NAME,
      url: canonical,
    },
    robots: noIndex ? { index: false, follow: false } : undefined,
  };
}

export const websiteRootMetadata = {
  siteName: SITE_NAME,
  defaultDescription: DEFAULT_DESCRIPTION,
} as const;
