/**
 * Static Blog content — Sprint 5 bootstrap / empty-CMS fallback only.
 *
 * Editorial source of truth for new posts:
 *   - Human: /admin/website/blog (Website CMS)
 *   - Git/AI: content/blog/*.md → npm run blog:publish
 *
 * Do NOT add daily SEO articles here. Keep this array as short seed posts.
 */

import { paginateItems, type PaginationResult } from "@/lib/website/pagination";

export type BlogArticle = {
  slug: string;
  title: string;
  summary: string;
  /** Paragraphs — supports `##`/`###` headings and `![alt](url)` figures. */
  body: string[];
  author: string;
  /** ISO-8601 for metadata / JSON-LD */
  publishDateIso: string;
  /**
   * ISO-8601 last content update (CMS `updatedAt`).
   * Falls back to publish date for static seed articles.
   */
  modifiedDateIso?: string;
  /** Jalali display label */
  publishDateLabel: string;
  coverLabel: string;
  /** Resolved CMS media URL or public path when cover is set */
  coverImageUrl?: string | null;
  tags: string[];
  relatedSlugs: string[];
  /** Optional CMS WebsiteSeo seed values */
  seo?: {
    metaTitle: string;
    metaDescription: string;
  };
};

export type BlogHeroContent = {
  eyebrow: string;
  title: string;
  description: string;
  primaryCta: { href: string; label: string };
  secondaryCta: { href: string; label: string };
};

export const BLOG_PAGE_SIZE = 6;

export const blogHero: BlogHeroContent = {
  eyebrow: "// BLOG",
  title: "وبلاگ مهندسی کادوس",
  description:
    "مقالات تخصصی با رویکرد علمی درباره EPC، هماهنگی رشته‌ها، ایمنی و مدیریت پروژه — همراه با ارجاع به منابع بین‌المللی.",
  primaryCta: { href: "/careers", label: "فرصت‌های همکاری" },
  secondaryCta: { href: "/contact", label: "تماس با ما" },
};

/** Seed / fallback posts — not the daily editorial pipeline. */
export const websiteBlogArticles: BlogArticle[] = [
  {
    slug: "field-truth-in-engineering",
    title: "حقیقت میدان در تصمیم‌های مهندسی",
    summary:
      "چرا بازدید سایت و بازخورد کارگاهی باید قبل از نهایی‌کردن برنامهٔ اجرایی در نظر گرفته شود.",
    body: [
      "در پروژه‌های صنعتی و عمرانی، فاصله بین نقشه و واقعیت میدان می‌تواند هزینه و زمان را جابه‌جا کند. تصمیم مهندسی بدون مشاهدهٔ شرایط واقعی اغلب بر فرضیات ناقص بنا می‌شود.",
      "رویکرد کادوس این است که برنامهٔ اجرایی با داده‌های میدانی هم‌تراز شود: دسترسی، تداخل رشته‌ها، محدودیت ایمنی و وضعیت مصالح باید در همان جلسات فنی دیده شوند.",
      "مستندسازی بازدیدها — حتی کوتاه — مسیر تصمیم را قابل پیگیری می‌کند و از تکرار اشتباه در فازهای بعدی جلوگیری می‌کند.",
      "برای تیم‌های همکار، این یعنی فرهنگ گزارش شفاف وضعیت؛ نه فقط گزارش موفقیت.",
    ],
    author: "تیم فنی کادوس",
    publishDateIso: "2026-07-10T08:00:00.000Z",
    publishDateLabel: "۱۴۰۵/۰۴/۱۹",
    coverLabel: "نمای میدانی پروژه",
    tags: ["مهندسی", "نظارت", "میدان"],
    relatedSlugs: ["document-traceability", "safety-before-speed"],
  },
  {
    slug: "document-traceability",
    title: "قابلیت ردیابی مدارک فنی",
    summary:
      "چگونه نسخه‌بندی و ارجاع مدارک، تعارض بین‌رشته‌ای را کاهش می‌دهد.",
    body: [
      "وقتی چند رشته هم‌زمان روی یک پکیج کار می‌کنند، بدون ردیابی نسخه، تعارض دیر دیده می‌شود — اغلب در کارگاه.",
      "یک چارچوب سادهٔ نام‌گذاری، تاریخ و مسئول بازنگری کافی است تا تیم بداند کدام مدرک «مرجع» است.",
      "هدف، بوروکراسی نیست؛ هدف جلوگیری از اجرای نسخهٔ منسوخ است.",
      "در پروژه‌های EPC این موضوع حیاتی‌تر می‌شود چون تأمین و اجرا به همان مدارک وابسته‌اند.",
    ],
    author: "واحد مدیریت پروژه",
    publishDateIso: "2026-06-28T08:00:00.000Z",
    publishDateLabel: "۱۴۰۵/۰۴/۰۷",
    coverLabel: "میز مدارک فنی",
    tags: ["مستندسازی", "EPC", "هماهنگی"],
    relatedSlugs: ["field-truth-in-engineering", "what-is-epc-project-guide"],
  },
  {
    slug: "safety-before-speed",
    title: "ایمنی قبل از سرعت",
    summary:
      "چرا فشردن برنامه بدون کنترل ایمنی، در نهایت پروژه را کند می‌کند.",
    body: [
      "فشار زمان واقعی است؛ اما میانبرهای ایمنی معمولاً تأخیرهای بزرگ‌تری می‌سازند.",
      "چک‌لیست‌های کوتاه کارگاهی، toolbox talk و توقف ایمن کار ابزارهایی هستند که هزینهٔ کمی دارند و اثر بالایی.",
      "فرهنگ ایمنی باید از مدیریت تا تیم اجرا یکسان باشد — نه شعار روی دیوار.",
      "برای همکاران جدید، آموزش ایمنی بخشی از onboarding حرفه‌ای است نه تشریفات.",
    ],
    author: "واحد HSE",
    publishDateIso: "2026-06-15T08:00:00.000Z",
    publishDateLabel: "۱۴۰۵/۰۳/۲۵",
    coverLabel: "کارگاه ایمنی",
    tags: ["ایمنی", "کارگاه", "فرهنگ"],
    relatedSlugs: [
      "field-truth-in-engineering",
      "civil-mech-elec-preconstruction-checklist",
    ],
  },
  {
    slug: "epc-coordination-basics",
    title: "مبانی هماهنگی در پروژه‌های EPC",
    summary:
      "نقاط اتصال مهندسی، تأمین و اجرا که نباید در سیلوهای جداگانه بمانند.",
    body: [
      "EPC فقط جمع سه کلمه نیست؛ یک مدل هماهنگی است. اگر مهندسی بدون نگاه تأمین طراحی کند، تغییر سفارش دیرهنگام اجتناب‌ناپذیر است.",
      "جلسات interface منظم بین رشته‌ها و پیمانکاران، تعارض را زودتر نمایان می‌کند.",
      "شاخص‌های سادهٔ پیشرفت (مدارک، سفارش، نصب) به کارفرما تصویر واقعی می‌دهد.",
      "کادوس در معرفی خدمات EPC بر همین یکپارچگی تأکید دارد.",
    ],
    author: "تیم EPC",
    publishDateIso: "2026-05-20T08:00:00.000Z",
    publishDateLabel: "۱۴۰۵/۰۲/۳۰",
    coverLabel: "هماهنگی EPC",
    tags: ["EPC", "مدیریت پروژه", "صنعتی"],
    relatedSlugs: ["what-is-epc-project-guide", "document-traceability"],
  },
  {
    slug: "project-controls-lite",
    title: "کنترل پروژه به‌اندازهٔ کافی",
    summary:
      "ابزارهای سبک کنترل زمان و هزینه که تیم‌های میانی واقعاً استفاده می‌کنند.",
    body: [
      "کنترل پروژه نباید فقط داشبورد زیبا باشد. اگر به‌روزرسانی داده سخت باشد، داده کهنه می‌شود.",
      "یک برنامهٔ مبنا، ثبت انحراف‌های مهم و مالک اقدام، حداقل قابل اتکاست.",
      "گزارش هفتگی کوتاه بهتر از گزارش ماهانهٔ حجیم و دیر است.",
      "این رویکرد با فلسفهٔ مهندسی کادوس — شفافیت عملیاتی — هم‌خوان است.",
    ],
    author: "دفتر PMO",
    publishDateIso: "2026-05-01T08:00:00.000Z",
    publishDateLabel: "۱۴۰۵/۰۲/۱۱",
    coverLabel: "برنامه زمان‌بندی",
    tags: ["کنترل پروژه", "زمان‌بندی", "گزارش"],
    relatedSlugs: ["epc-coordination-basics", "document-traceability"],
  },
  {
    slug: "cooperating-engineer-path",
    title: "مسیر همکاری مهندسان متخصص",
    summary:
      "چگونه مهندسان همکار از آشنایی تا ثبت درخواست در مسیر رسمی حرکت می‌کنند.",
    body: [
      "کادوس مسیر همکاری را از طریق سامانهٔ موجود `/cooperate` مدیریت می‌کند — بدون فرم موازی در صفحات بازاریابی.",
      "صفحهٔ فرصت‌ها فرهنگ و فرآیند را توضیح می‌دهد؛ ثبت درخواست در همان مسیر عملیاتی انجام می‌شود.",
      "بررسی توسط منابع انسانی و CRM انجام می‌شود و بازخورد از کانال‌های اطلاع‌رسانی سامانه می‌رسد.",
      "اگر مهندس هستید، ابتدا خدمات و پروژه‌های عمومی را ببینید، سپس درخواست را ثبت کنید.",
    ],
    author: "منابع انسانی",
    publishDateIso: "2026-04-12T08:00:00.000Z",
    publishDateLabel: "۱۴۰۵/۰۱/۲۳",
    coverLabel: "شبکه متخصصان",
    tags: ["همکاری", "مهندسی", "فرآیند"],
    relatedSlugs: ["safety-before-speed", "field-truth-in-engineering"],
  },
  {
    slug: "civil-mech-electrical-interfaces",
    title: "تداخل عمران، مکانیک و برق",
    summary:
      "نمونهٔ تعارض‌های رایج بین‌رشته‌ای و زمان مناسب برای رفع آن‌ها.",
    body: [
      "بسیاری از تداخل‌ها در نقشه دیده می‌شوند اگر جلسهٔ هماهنگی زود برگزار شود.",
      "فضای تجهیزات، مسیر کابل و بازشوهای سازه باید هم‌زمان دیده شوند.",
      "ثبت تصمیمات interface در دقیقهٔ جلسه، از بازگشت بحث در کارگاه جلوگیری می‌کند.",
      "این موضوع در خدمات چندرشته‌ای کادوس به‌عنوان اصل فلسفهٔ مهندسی آمده است.",
    ],
    author: "تیم طراحی",
    publishDateIso: "2026-03-18T08:00:00.000Z",
    publishDateLabel: "۱۴۰۴/۱۲/۲۷",
    coverLabel: "هماهنگی رشته‌ها",
    tags: ["عمران", "مکانیک", "برق"],
    relatedSlugs: [
      "civil-mech-elec-preconstruction-checklist",
      "epc-coordination-basics",
    ],
  },
];

export function getBlogArticle(slug: string): BlogArticle | undefined {
  return websiteBlogArticles.find((article) => article.slug === slug);
}

export function getBlogSlugs(): string[] {
  return websiteBlogArticles.map((article) => article.slug);
}

export function getRelatedBlogArticles(article: BlogArticle): BlogArticle[] {
  return article.relatedSlugs
    .map((slug) => getBlogArticle(slug))
    .filter((item): item is BlogArticle => Boolean(item));
}

export function listBlogArticlesPage(
  page = 1,
  pageSize = BLOG_PAGE_SIZE,
): PaginationResult<BlogArticle> {
  return paginateItems(websiteBlogArticles, page, pageSize);
}

export function getBlogDetailPath(slug: string): string {
  return `/blog/${slug}`;
}
