/**
 * Static Contact content — Sprint 4.
 * No backend form in this sprint — informational + CTAs only.
 * Future CMS: replace this module’s data source; keep shapes stable.
 */

export type ContactHeroContent = {
  eyebrow: string;
  title: string;
  description: string;
  primaryCta: { href: string; label: string };
  secondaryCta: { href: string; label: string };
};

export type ContactOfficeInfo = {
  name: string;
  address: string;
  city: string;
  postalHint?: string;
};

export type ContactMethodItem = {
  id: string;
  code: string;
  label: string;
  value: string;
  href?: string;
  note?: string;
};

export type ContactCardItem = {
  id: string;
  code: string;
  title: string;
  description: string;
  cta: { href: string; label: string };
};

export type ContactHoursItem = {
  id: string;
  days: string;
  hours: string;
};

export const contactHero: ContactHeroContent = {
  eyebrow: "// CONTACT",
  title: "تماس با گروه مهندسین کادوس",
  description:
    "برای مشاوره پروژه، خدمات مهندسی یا هماهنگی اداری از کانال‌های زیر استفاده کنید. فرم پیام عمومی در اسپرینت بعدی اضافه می‌شود.",
  primaryCta: { href: "/services", label: "مشاهده خدمات" },
  secondaryCta: { href: "/cooperate", label: "درخواست همکاری" },
};

export const contactOffice: ContactOfficeInfo = {
  name: "دفتر مرکزی گروه مهندسین کادوس",
  address: "تهران — خیابان نمونه، پلاک ۰، واحد مهندسی",
  city: "تهران، ایران",
  postalHint: "کد پستی پس از تأیید تحریریه به‌روزرسانی می‌شود",
};

export const contactMethods: ContactMethodItem[] = [
  {
    id: "phone",
    code: "TEL",
    label: "تلفن",
    value: "۰۲۱-۰۰۰۰۰۰۰۰",
    href: "tel:+982100000000",
    note: "ساعات اداری",
  },
  {
    id: "mobile",
    code: "MOB",
    label: "همراه هماهنگی",
    value: "۰۹۱۲۰۰۰۰۰۰۰",
    href: "tel:+989120000000",
    note: "پیامک / تماس کاری",
  },
  {
    id: "email",
    code: "MAIL",
    label: "ایمیل",
    value: "info@kadoos.example",
    href: "mailto:info@kadoos.example",
    note: "پاسخ در ساعات اداری",
  },
  {
    id: "portal",
    code: "ERP",
    label: "پرتال داخلی",
    value: "ورود کارکنان و همکاران تأییدشده",
    href: "/login",
    note: "OTP موجود",
  },
];

export const contactCards: ContactCardItem[] = [
  {
    id: "projects",
    code: "INQ-01",
    title: "استعلام پروژه",
    description: "برای معرفی پروژه یا دریافت مشاورهٔ مهندسی با واحد ارتباط در تماس باشید.",
    cta: { href: "/services", label: "خدمات ما" },
  },
  {
    id: "talent",
    code: "INQ-02",
    title: "همکاری تخصصی",
    description: "مهندسان و متخصصان اجرایی از مسیر رسمی همکاری اقدام کنند.",
    cta: { href: "/cooperate", label: "فرم همکاری" },
  },
  {
    id: "general",
    code: "INQ-03",
    title: "سوالات عمومی",
    description: "پاسخ بسیاری از سوالات در FAQ آمده است؛ در غیر این صورت تماس بگیرید.",
    cta: { href: "/faq", label: "پرسش‌های متداول" },
  },
];

export const contactHours: ContactHoursItem[] = [
  { id: "weekdays", days: "شنبه تا چهارشنبه", hours: "۰۹:۰۰ – ۱۷:۰۰" },
  { id: "thursday", days: "پنج‌شنبه", hours: "۰۹:۰۰ – ۱۳:۰۰" },
  { id: "friday", days: "جمعه و تعطیلات رسمی", hours: "تعطیل" },
];

export const contactMap = {
  eyebrow: "// MAP",
  title: "موقعیت دفتر",
  description: "نقشهٔ تعاملی در نسخهٔ بعدی؛ فعلاً جای‌نگهدار تحریریه‌ای.",
  placeholderLabel: "نقشه به‌زودی",
  placeholderHint: "مختصات و نقشهٔ تعبیه پس از تأیید آدرس نهایی اضافه می‌شود.",
} as const;

export const contactFinalCta = {
  eyebrow: "// NEXT",
  title: "مسیر مناسب را انتخاب کنید",
  description: "خدمات برای کارفرمایان — همکاری برای متخصصان.",
  ctas: [
    { href: "/services", label: "خدمات مهندسی", variant: "primary" as const },
    { href: "/cooperate", label: "درخواست همکاری", variant: "signal" as const },
    { href: "/about", label: "درباره ما", variant: "secondary" as const },
  ],
} as const;
