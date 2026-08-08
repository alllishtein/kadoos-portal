/**
 * Static Downloads content — Sprint 4.
 * Public marketing files only — no private storage integration.
 * Future CMS: replace this module’s data source; keep shapes stable.
 */

export type DownloadCategoryId =
  | "profile"
  | "catalogs"
  | "certificates"
  | "brochures"
  | "documents";

export type DownloadItem = {
  id: string;
  slug: string;
  code: string;
  title: string;
  description: string;
  category: DownloadCategoryId;
  fileType: string;
  sizeLabel: string;
  updatedLabel: string;
  /** Future public URL — placeholder only in this sprint. */
  href?: string;
  /** Optional CMS media library id */
  mediaId?: string | null;
  icon?: string | null;
};

export type DownloadCategoryGroup = {
  id: DownloadCategoryId;
  code: string;
  title: string;
  description: string;
};

export type DownloadsHeroContent = {
  eyebrow: string;
  title: string;
  description: string;
  primaryCta: { href: string; label: string };
  secondaryCta: { href: string; label: string };
};

export const downloadsHero: DownloadsHeroContent = {
  eyebrow: "// DOWNLOADS",
  title: "دانلودهای عمومی",
  description:
    "پروفایل شرکت، کاتالوگ‌ها، گواهینامه‌ها، بروشورها و اسناد عمومی. اتصال به فایل واقعی پس از مخزن عمومی فعال می‌شود.",
  primaryCta: { href: "/contact", label: "درخواست فایل" },
  secondaryCta: { href: "/certificates", label: "گواهینامه‌ها" },
};

export const downloadCategories: DownloadCategoryGroup[] = [
  {
    id: "profile",
    code: "DL-PF",
    title: "پروفایل شرکت",
    description: "معرفی کلی توانمندی‌ها و ساختار عمومی.",
  },
  {
    id: "catalogs",
    code: "DL-CT",
    title: "کاتالوگ‌ها",
    description: "فهرست خدمات و توانمندی‌های تخصصی.",
  },
  {
    id: "certificates",
    code: "DL-CR",
    title: "گواهینامه‌ها",
    description: "نسخه‌های عمومی مدارک اعتبارسنجی.",
  },
  {
    id: "brochures",
    code: "DL-BR",
    title: "بروشورها",
    description: "مواد معرفی کوتاه برای کارفرمایان و همکاران.",
  },
  {
    id: "documents",
    code: "DL-DC",
    title: "اسناد",
    description: "فرم‌ها و اسناد عمومی غیرمحرمانه.",
  },
];

export const websiteDownloads: DownloadItem[] = [
  {
    id: "d1",
    slug: "company-profile",
    code: "FILE-01",
    title: "پروفایل شرکت کادوس",
    description: "معرفی گروه مهندسین، حوزه‌ها و نمونه توانمندی‌ها.",
    category: "profile",
    fileType: "PDF",
    sizeLabel: "—",
    updatedLabel: "۱۴۰۵/۰۴",
  },
  {
    id: "d2",
    slug: "services-catalog",
    code: "FILE-02",
    title: "کاتالوگ خدمات",
    description: "خلاصهٔ خدمات EPC، صنعتی، عمران و مشاوره.",
    category: "catalogs",
    fileType: "PDF",
    sizeLabel: "—",
    updatedLabel: "۱۴۰۵/۰۳",
  },
  {
    id: "d3",
    slug: "capability-statement",
    code: "FILE-03",
    title: "بیانیه توانمندی",
    description: "فهرست قابلیت‌های مهندسی و مدیریت پروژه.",
    category: "catalogs",
    fileType: "PDF",
    sizeLabel: "—",
    updatedLabel: "۱۴۰۵/۰۲",
  },
  {
    id: "d4",
    slug: "certificates-pack",
    code: "FILE-04",
    title: "بسته گواهینامه‌های عمومی",
    description: "نسخهٔ فشردهٔ مدارک عمومی برای due diligence.",
    category: "certificates",
    fileType: "ZIP",
    sizeLabel: "—",
    updatedLabel: "۱۴۰۴/۱۲",
  },
  {
    id: "d5",
    slug: "cooperate-brochure",
    code: "FILE-05",
    title: "بروشور همکاری",
    description: "معرفی مسیر همکاری متخصصان با کادوس.",
    category: "brochures",
    fileType: "PDF",
    sizeLabel: "—",
    updatedLabel: "۱۴۰۵/۰۱",
  },
  {
    id: "d6",
    slug: "client-brochure",
    code: "FILE-06",
    title: "بروشور کارفرمایان",
    description: "خلاصهٔ خدمات برای تصمیم‌گیران پروژه.",
    category: "brochures",
    fileType: "PDF",
    sizeLabel: "—",
    updatedLabel: "۱۴۰۴/۱۱",
  },
  {
    id: "d7",
    slug: "public-forms-index",
    code: "FILE-07",
    title: "فهرست فرم‌های عمومی",
    description: "راهنمای اسناد عمومی غیرمحرمانه (بدون فایل HR خصوصی).",
    category: "documents",
    fileType: "PDF",
    sizeLabel: "—",
    updatedLabel: "۱۴۰۴/۱۰",
  },
  {
    id: "d8",
    slug: "safety-overview",
    code: "FILE-08",
    title: "خلاصه سیاست ایمنی",
    description: "نسخهٔ عمومی اصول ایمنی کارگاهی.",
    category: "documents",
    fileType: "PDF",
    sizeLabel: "—",
    updatedLabel: "۱۴۰۴/۰۹",
  },
];

export function getDownloadsByCategory(
  category: DownloadCategoryId,
  items: DownloadItem[] = websiteDownloads,
): DownloadItem[] {
  return items.filter((item) => item.category === category);
}

export const downloadsFinalCta = {
  eyebrow: "// REQUEST",
  title: "فایل مورد نظر را نیافتید؟",
  description: "درخواست خود را از طریق تماس اعلام کنید تا نسخهٔ مناسب ارسال شود.",
  ctas: [
    { href: "/contact", label: "تماس با ما", variant: "primary" as const },
    { href: "/certificates", label: "گواهینامه‌ها", variant: "secondary" as const },
  ],
} as const;
