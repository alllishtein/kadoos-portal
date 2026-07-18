/**
 * Static Certificates content — Sprint 4.
 * Public credentials only — never private recruitment/payslip files.
 * Future CMS: replace this module’s data source; keep shapes stable.
 */

export type CertificateItem = {
  id: string;
  slug: string;
  code: string;
  title: string;
  issuer: string;
  yearLabel: string;
  summary: string;
  /** Future public asset URL — placeholder only in this sprint. */
  downloadHref?: string;
  thumbnailLabel: string;
  /** Optional CMS media library id for preview / download */
  mediaId?: string | null;
  previewImageUrl?: string | null;
  groupId?: string | null;
};

export type CertificatesHeroContent = {
  eyebrow: string;
  title: string;
  description: string;
  primaryCta: { href: string; label: string };
  secondaryCta: { href: string; label: string };
};

export const certificatesHero: CertificatesHeroContent = {
  eyebrow: "// CERTIFICATES",
  title: "گواهینامه‌ها و مجوزها",
  description:
    "مدارک عمومی اعتبارسنجی شرکت. تصاویر و فایل‌های دانلود پس از اتصال به مخزن عمومی بازاریابی فعال می‌شوند.",
  primaryCta: { href: "/contact", label: "استعلام اعتبار" },
  secondaryCta: { href: "/about", label: "درباره ما" },
};

export const certificatesIntro = {
  eyebrow: "// CREDENTIALS",
  title: "اعتبار حرفه‌ای",
  description:
    "فهرست تحریریه‌ای مجوزها و عضویت‌ها — جدا از فایل‌های خصوصی پرتال.",
} as const;

export const websiteCertificates: CertificateItem[] = [
  {
    id: "c1",
    slug: "engineering-license",
    code: "CRT-01",
    title: "پروانه اشتغال مهندسی",
    issuer: "سازمان نظام مهندسی",
    yearLabel: "۱۴۰۲",
    summary: "مجوز فعالیت تخصصی در حوزهٔ مهندسی مرتبط.",
    thumbnailLabel: "نمای گواهی",
  },
  {
    id: "c2",
    slug: "iso-quality",
    code: "CRT-02",
    title: "گواهی مدیریت کیفیت",
    issuer: "مرجع گواهی کیفیت",
    yearLabel: "۱۴۰۳",
    summary: "چارچوب کیفیت فرآیندهای مهندسی و مستندسازی.",
    thumbnailLabel: "نمای گواهی",
  },
  {
    id: "c3",
    slug: "safety-compliance",
    code: "CRT-03",
    title: "تأییدیه ایمنی کارگاهی",
    issuer: "واحد ایمنی و بهداشت",
    yearLabel: "۱۴۰۱",
    summary: "پایبندی به الزامات ایمنی در پروژه‌های میدانی.",
    thumbnailLabel: "نمای گواهی",
  },
  {
    id: "c4",
    slug: "contractor-grade",
    code: "CRT-04",
    title: "رتبه پیمانکاری",
    issuer: "مرجع رتبه‌بندی پیمانکاران",
    yearLabel: "۱۴۰۰",
    summary: "رتبهٔ عمومی برای فعالیت‌های پیمانکاری مرتبط.",
    thumbnailLabel: "نمای گواهی",
  },
  {
    id: "c5",
    slug: "membership-association",
    code: "CRT-05",
    title: "عضویت انجمن تخصصی",
    issuer: "انجمن مهندسی",
    yearLabel: "۱۴۰۴",
    summary: "عضویت فعال در شبکهٔ حرفه‌ای مهندسی.",
    thumbnailLabel: "نمای گواهی",
  },
  {
    id: "c6",
    slug: "training-partner",
    code: "CRT-06",
    title: "گواهی آموزش تخصصی",
    issuer: "مرکز آموزش فنی",
    yearLabel: "۱۳۹۹",
    summary: "برنامهٔ آموزش ایمنی و مهارت‌های اجرایی تیم‌ها.",
    thumbnailLabel: "نمای گواهی",
  },
];

export const certificatesFinalCta = {
  eyebrow: "// VERIFY",
  title: "نیاز به تأیید اعتبار دارید؟",
  description: "برای استعلام رسمی با واحد ارتباط تماس بگیرید.",
  ctas: [
    { href: "/contact", label: "تماس با ما", variant: "primary" as const },
    { href: "/downloads", label: "دانلودها", variant: "secondary" as const },
  ],
} as const;
