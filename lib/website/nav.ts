export type WebsiteNavLink = {
  href: string;
  label: string;
  /** Optional mono section code for breadcrumbs / chrome */
  code?: string;
};

/** Primary desktop nav (scannable). */
export const WEBSITE_PRIMARY_NAV: WebsiteNavLink[] = [
  { href: "/about", label: "درباره ما", code: "ABT" },
  { href: "/services", label: "خدمات", code: "SVC" },
  { href: "/projects", label: "پروژه‌ها", code: "PRJ" },
  { href: "/careers", label: "فرصت‌ها", code: "CAR" },
  { href: "/news", label: "اخبار", code: "NWS" },
  { href: "/contact", label: "تماس", code: "CTC" },
];

/** Secondary links under «بیشتر» / mobile drawer. */
export const WEBSITE_MORE_NAV: WebsiteNavLink[] = [
  { href: "/blog", label: "وبلاگ", code: "BLG" },
  { href: "/certificates", label: "گواهینامه‌ها", code: "CRT" },
  { href: "/gallery", label: "گالری", code: "GAL" },
  { href: "/downloads", label: "دانلودها", code: "DL" },
  { href: "/faq", label: "پرسش‌های متداول", code: "FAQ" },
];

export const WEBSITE_FOOTER_COMPANY: WebsiteNavLink[] = [
  { href: "/about", label: "درباره ما" },
  { href: "/services", label: "خدمات" },
  { href: "/projects", label: "پروژه‌ها" },
  { href: "/certificates", label: "گواهینامه‌ها" },
];

export const WEBSITE_FOOTER_CONTENT: WebsiteNavLink[] = [
  { href: "/careers", label: "فرصت‌های همکاری" },
  { href: "/blog", label: "وبلاگ" },
  { href: "/news", label: "اخبار" },
  { href: "/faq", label: "پرسش‌های متداول" },
  { href: "/gallery", label: "گالری" },
  { href: "/downloads", label: "دانلودها" },
];

export const WEBSITE_FOOTER_CONNECT: WebsiteNavLink[] = [
  { href: "/contact", label: "تماس با ما" },
  { href: "/privacy", label: "حریم خصوصی" },
  { href: "/terms", label: "شرایط استفاده" },
  { href: "/login", label: "ورود به پرتال" },
];

export const WEBSITE_ALL_NAV: WebsiteNavLink[] = [
  ...WEBSITE_PRIMARY_NAV,
  ...WEBSITE_MORE_NAV,
];
