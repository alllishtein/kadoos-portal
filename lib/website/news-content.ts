/**
 * Static News content — Sprint 5.
 * Time-bound company announcements (distinct from Blog & ERP Notifications).
 * Future CMS: replace this module’s data source; keep shapes stable.
 */

import { paginateItems, type PaginationResult } from "@/lib/website/pagination";

export type NewsCategoryId =
  | "announcement"
  | "project"
  | "recruitment"
  | "event";

export type NewsArticle = {
  slug: string;
  title: string;
  summary: string;
  body: string[];
  author: string;
  publishDateIso: string;
  /** ISO-8601 last content update (CMS `updatedAt`); static seed uses publish. */
  modifiedDateIso?: string;
  publishDateLabel: string;
  coverLabel: string;
  /** Resolved CMS media URL when coverMediaId is set */
  coverImageUrl?: string | null;
  category: NewsCategoryId;
  tags: string[];
  relatedSlugs: string[];
};

export type NewsCategoryFilter = {
  id: NewsCategoryId | "all";
  label: string;
};

export type NewsHeroContent = {
  eyebrow: string;
  title: string;
  description: string;
  primaryCta: { href: string; label: string };
  secondaryCta: { href: string; label: string };
};

export const NEWS_PAGE_SIZE = 6;

export const newsHero: NewsHeroContent = {
  eyebrow: "// NEWS",
  title: "اخبار گروه مهندسین کادوس",
  description:
    "اطلاعیه‌های شرکت، به‌روزرسانی پروژه‌ها، فراخوان همکاری و رویدادها — جدا از اعلان‌های داخلی پرتال.",
  primaryCta: { href: "/cooperate", label: "درخواست همکاری" },
  secondaryCta: { href: "/blog", label: "وبلاگ تخصصی" },
};

export const newsCategories: NewsCategoryFilter[] = [
  { id: "all", label: "همه" },
  { id: "announcement", label: "اطلاعیه" },
  { id: "project", label: "پروژه" },
  { id: "recruitment", label: "همکاری" },
  { id: "event", label: "رویداد" },
];

export const newsCategoryLabels: Record<NewsCategoryId, string> = {
  announcement: "اطلاعیه",
  project: "پروژه",
  recruitment: "همکاری",
  event: "رویداد",
};

export const websiteNewsArticles: NewsArticle[] = [
  {
    slug: "site-launch",
    title: "راه‌اندازی وب‌سایت رسمی گروه مهندسین کادوس",
    summary: "چهرهٔ عمومی شرکت با معرفی خدمات، پروژه‌ها و مسیر همکاری منتشر شد.",
    body: [
      "وب‌سایت رسمی گروه مهندسین کادوس به‌عنوان چهرهٔ عمومی شرکت منتشر شد.",
      "بازدیدکنندگان می‌توانند خدمات، پروژه‌های منتخب، فرصت‌های همکاری و راه‌های تماس را بدون ورود به پرتال داخلی مشاهده کنند.",
      "مسیر درخواست همکاری همچنان از سامانهٔ موجود `/cooperate` انجام می‌شود.",
      "به‌روزرسانی‌های بعدی شامل غنی‌سازی محتوا و اتصال تدریجی به CMS خواهد بود.",
    ],
    author: "روابط عمومی",
    publishDateIso: "2026-07-18T08:00:00.000Z",
    publishDateLabel: "۱۴۰۵/۰۴/۲۷",
    coverLabel: "راه‌اندازی سایت",
    category: "announcement",
    tags: ["وب‌سایت", "شرکت"],
    relatedSlugs: ["partner-call", "safety-workshop"],
  },
  {
    slug: "safety-workshop",
    title: "کارگاه ایمنی کارگاهی برای تیم‌های میدانی",
    summary: "مرور الزامات ایمنی و گزارش‌گیری در پروژه‌های در حال اجرا.",
    body: [
      "کارگاه ایمنی برای تیم‌های میدانی با تمرکز بر چک‌لیست کارگاهی و گزارش رویداد برگزار شد.",
      "هدف، یکسان‌سازی زبان ایمنی بین ناظران و تیم‌های اجرایی همکار است.",
      "مواد آموزشی عمومی در بخش دانلودها به‌تدریج منتشر می‌شود.",
    ],
    author: "واحد HSE",
    publishDateIso: "2026-06-02T08:00:00.000Z",
    publishDateLabel: "۱۴۰۵/۰۳/۱۲",
    coverLabel: "کارگاه ایمنی",
    category: "event",
    tags: ["ایمنی", "آموزش"],
    relatedSlugs: ["site-launch", "industrial-complex-update"],
  },
  {
    slug: "partner-call",
    title: "فراخوان همکاری متخصصان سازه و نظارت",
    summary: "ثبت‌نام از طریق فرم همکاری برای تکمیل بانک متخصصان فعال.",
    body: [
      "کادوس برای تکمیل شبکهٔ متخصصان سازه و نظارت، فراخوان همکاری منتشر کرده است.",
      "متقاضیان باید از مسیر رسمی `/cooperate` اقدام کنند؛ فرم موازی وجود ندارد.",
      "بررسی درخواست‌ها در سامانهٔ داخلی منابع انسانی و CRM انجام می‌شود.",
    ],
    author: "منابع انسانی",
    publishDateIso: "2026-04-25T08:00:00.000Z",
    publishDateLabel: "۱۴۰۵/۰۲/۰۵",
    coverLabel: "فراخوان همکاری",
    category: "recruitment",
    tags: ["همکاری", "سازه", "نظارت"],
    relatedSlugs: ["site-launch", "safety-workshop"],
  },
  {
    slug: "industrial-complex-update",
    title: "به‌روزرسانی پروژهٔ مجتمع صنعتی شمال",
    summary: "پیشرفت فاز توسعهٔ سالن تولید در پورتفولیو عمومی اعلام شد.",
    body: [
      "در پورتفولیو عمومی، پیشرفت تحریریه‌ای پروژهٔ مجتمع صنعتی شمال به‌روزرسانی شد.",
      "این اطلاعیهٔ عمومی جایگزین گزارش‌های عملیاتی پرتال نیست و جزئیات محرمانه ندارد.",
      "علاقه‌مندان به پروژه‌های مشابه می‌توانند از مسیر تماس اقدام کنند.",
    ],
    author: "دفتر پروژه",
    publishDateIso: "2026-05-10T08:00:00.000Z",
    publishDateLabel: "۱۴۰۵/۰۲/۲۰",
    coverLabel: "مجتمع صنعتی",
    category: "project",
    tags: ["صنعتی", "پروژه"],
    relatedSlugs: ["site-launch", "safety-workshop"],
  },
  {
    slug: "engineering-open-day",
    title: "روز معرفی فرصت‌های مهندسی",
    summary: "نشست معرفی فرهنگ همکاری و مسیر ثبت درخواست برای متخصصان.",
    body: [
      "روز معرفی فرصت‌های مهندسی برای آشنایی متخصصان با فرهنگ و فرآیند همکاری برگزار می‌شود.",
      "ثبت‌نام قطعی همکاری همچنان فقط از مسیر `/cooperate` معتبر است.",
      "جزئیات زمان و مکان پس از نهایی‌سازی در همین بخش اخبار اعلام خواهد شد.",
    ],
    author: "روابط عمومی",
    publishDateIso: "2026-03-01T08:00:00.000Z",
    publishDateLabel: "۱۴۰۴/۱۲/۱۱",
    coverLabel: "رویداد معرفی",
    category: "event",
    tags: ["رویداد", "همکاری"],
    relatedSlugs: ["partner-call", "site-launch"],
  },
  {
    slug: "services-catalog-refresh",
    title: "به‌روزرسانی معرفی خدمات مهندسی",
    summary: "صفحهٔ خدمات با هشت حوزهٔ تخصصی به‌روزرسانی محتوایی شد.",
    body: [
      "معرفی خدمات عمومی کادوس شامل EPC، ساخت صنعتی، عمران، مکانیک، برق، نفت و گاز، مدیریت پروژه و مشاوره به‌روز شد.",
      "جزئیات هر خدمت در آینده از مسیر `/services/[slug]` تکمیل می‌شود.",
      "برای استعلام پروژه از صفحهٔ تماس استفاده کنید.",
    ],
    author: "تیم وب‌سایت",
    publishDateIso: "2026-07-12T08:00:00.000Z",
    publishDateLabel: "۱۴۰۵/۰۴/۲۱",
    coverLabel: "کاتالوگ خدمات",
    category: "announcement",
    tags: ["خدمات", "وب‌سایت"],
    relatedSlugs: ["site-launch", "industrial-complex-update"],
  },
];

export function getNewsArticle(slug: string): NewsArticle | undefined {
  return websiteNewsArticles.find((article) => article.slug === slug);
}

export function getNewsSlugs(): string[] {
  return websiteNewsArticles.map((article) => article.slug);
}

export function getRelatedNewsArticles(article: NewsArticle): NewsArticle[] {
  return article.relatedSlugs
    .map((slug) => getNewsArticle(slug))
    .filter((item): item is NewsArticle => Boolean(item));
}

export function listNewsArticlesPage(
  page = 1,
  pageSize = NEWS_PAGE_SIZE,
): PaginationResult<NewsArticle> {
  return paginateItems(websiteNewsArticles, page, pageSize);
}

export function filterNewsByCategory(
  category: NewsCategoryId | "all",
  articles: NewsArticle[] = websiteNewsArticles,
): NewsArticle[] {
  if (category === "all") {
    return articles;
  }
  return articles.filter((article) => article.category === category);
}

export function getNewsDetailPath(slug: string): string {
  return `/news/${slug}`;
}
