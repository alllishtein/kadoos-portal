/**
 * Static Gallery content — Sprint 4.
 * Editorial imagery placeholders — public-safe only.
 * Future CMS: replace this module’s data source; keep shapes stable.
 */

export type GalleryCategoryId =
  | "all"
  | "projects"
  | "construction"
  | "team"
  | "events";

export type GalleryItem = {
  id: string;
  slug: string;
  code: string;
  title: string;
  caption: string;
  category: Exclude<GalleryCategoryId, "all">;
  alt: string;
  /** Optional CMS media library id */
  mediaId?: string | null;
  /** Resolved public URL from media loader */
  imageUrl?: string | null;
  featured?: boolean;
};

export type GalleryCategoryFilter = {
  id: GalleryCategoryId;
  label: string;
};

export type GalleryHeroContent = {
  eyebrow: string;
  title: string;
  description: string;
  primaryCta: { href: string; label: string };
  secondaryCta: { href: string; label: string };
};

export const galleryHero: GalleryHeroContent = {
  eyebrow: "// GALLERY",
  title: "گالری مهندسی",
  description:
    "نمونه‌های بصری از پروژه‌ها، ساخت، تیم و رویدادها. تصاویر نهایی از مخزن عمومی CMS جایگزین می‌شوند.",
  primaryCta: { href: "/projects", label: "پروژه‌های منتخب" },
  secondaryCta: { href: "/contact", label: "تماس با ما" },
};

export const galleryCategories: GalleryCategoryFilter[] = [
  { id: "all", label: "همه" },
  { id: "projects", label: "پروژه‌ها" },
  { id: "construction", label: "ساخت" },
  { id: "team", label: "تیم" },
  { id: "events", label: "رویدادها" },
];

export const websiteGallery: GalleryItem[] = [
  {
    id: "g1",
    slug: "plant-hall",
    code: "GAL-01",
    title: "سالن تولید",
    caption: "نمای کلی سالن صنعتی در فاز تحویل.",
    category: "projects",
    alt: "جای‌نگهدار تصویر سالن تولید صنعتی",
  },
  {
    id: "g2",
    slug: "steel-frame",
    code: "GAL-02",
    title: "اسکلت فولادی",
    caption: "مرحلهٔ نصب اسکلت در پروژهٔ ساختمانی.",
    category: "construction",
    alt: "جای‌نگهدار تصویر اسکلت فولادی کارگاهی",
  },
  {
    id: "g3",
    slug: "site-walkdown",
    code: "GAL-03",
    title: "بازدید سایت",
    caption: "تیم نظارت در حال بررسی وضعیت میدانی.",
    category: "team",
    alt: "جای‌نگهدار تصویر تیم نظارت در سایت",
  },
  {
    id: "g4",
    slug: "safety-workshop",
    code: "GAL-04",
    title: "کارگاه ایمنی",
    caption: "جلسهٔ آموزش ایمنی کارگاهی.",
    category: "events",
    alt: "جای‌نگهدار تصویر کارگاه ایمنی",
  },
  {
    id: "g5",
    slug: "pipeline-view",
    code: "GAL-05",
    title: "مسیر انتقال",
    caption: "کریدور خطوط در فاز اجرا.",
    category: "projects",
    alt: "جای‌نگهدار تصویر مسیر خطوط انتقال",
  },
  {
    id: "g6",
    slug: "formwork",
    code: "GAL-06",
    title: "قالب‌بندی",
    caption: "آماده‌سازی قالب در کارگاه عمرانی.",
    category: "construction",
    alt: "جای‌نگهدار تصویر قالب‌بندی بتن",
  },
  {
    id: "g7",
    slug: "engineering-desk",
    code: "GAL-07",
    title: "میز مهندسی",
    caption: "هماهنگی مدارک فنی در دفتر پروژه.",
    category: "team",
    alt: "جای‌نگهدار تصویر میز کار مهندسی",
  },
  {
    id: "g8",
    slug: "partner-day",
    code: "GAL-08",
    title: "روز همکاری",
    caption: "نشست معرفی فرصت‌های همکاری تخصصی.",
    category: "events",
    alt: "جای‌نگهدار تصویر رویداد همکاری",
  },
];

export function filterGalleryByCategory(
  items: GalleryItem[],
  category: GalleryCategoryId,
): GalleryItem[] {
  if (category === "all") {
    return items;
  }
  return items.filter((item) => item.category === category);
}

export const galleryFinalCta = {
  eyebrow: "// MORE",
  title: "جزئیات پروژه‌ها را ببینید",
  description: "گالری مکمل پورتفولیو عمومی است — نه آرشیو عملیاتی پرتال.",
  ctas: [
    { href: "/projects", label: "پروژه‌ها", variant: "primary" as const },
    { href: "/cooperate", label: "درخواست همکاری", variant: "signal" as const },
  ],
} as const;
