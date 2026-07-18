/**
 * Static Services content — Sprint 3.
 * Future CMS: replace this module’s data source; keep shapes stable.
 * Detail routes `/services/[slug]` are reserved — not built in this sprint.
 */

export type ServiceIconId =
  | "epc"
  | "industrial"
  | "civil"
  | "mechanical"
  | "electrical"
  | "oil-gas"
  | "pm"
  | "consulting";

export type WebsiteServiceItem = {
  /** Future detail path: `/services/${slug}` */
  slug: string;
  code: string;
  title: string;
  summary: string;
  icon: ServiceIconId;
  cta: { href: string; label: string };
};

export type ServicesHeroContent = {
  eyebrow: string;
  title: string;
  description: string;
  primaryCta: { href: string; label: string };
  secondaryCta: { href: string; label: string };
};

export const servicesHero: ServicesHeroContent = {
  eyebrow: "// SERVICES",
  title: "خدمات مهندسی کادوس",
  description:
    "از EPC و ساخت صنعتی تا مهندسی عمران، مکانیک، برق و مشاوره — توانمندی‌های تخصصی برای پروژه‌های پیچیده.",
  primaryCta: { href: "/contact", label: "مشاوره و تماس" },
  secondaryCta: { href: "/projects", label: "نمونه‌کارها" },
};

export const servicesIntro = {
  eyebrow: "// OVERVIEW",
  title: "حوزه‌های تخصصی",
  description:
    "هر خدمت یک مسیر مستقل برای جزئیات آینده دارد؛ در این نسخه، نمای کلی حرفه‌ای و مسیر تماس فراهم است.",
} as const;

/**
 * Canonical public services catalogue.
 * `slug` is stable for future `/services/[slug]` pages.
 */
export const websiteServices: WebsiteServiceItem[] = [
  {
    slug: "epc-projects",
    code: "SVC-01",
    title: "پروژه‌های EPC",
    summary:
      "هماهنگی مهندسی، تأمین و اجرا در قالب یکپارچه برای پروژه‌های صنعتی و زیربنایی.",
    icon: "epc",
    cta: { href: "/contact", label: "مشاوره EPC" },
  },
  {
    slug: "industrial-construction",
    code: "SVC-02",
    title: "ساخت صنعتی",
    summary:
      "طراحی و اجرای سالن‌های تولید، زیرساخت کارخانه و توسعهٔ فضاهای صنعتی.",
    icon: "industrial",
    cta: { href: "/contact", label: "درخواست ساخت صنعتی" },
  },
  {
    slug: "civil-engineering",
    code: "SVC-03",
    title: "مهندسی عمران",
    summary:
      "طراحی، کنترل و نظارت سازه‌های عمرانی، ساختمانی و زیربنایی.",
    icon: "civil",
    cta: { href: "/contact", label: "مشاوره عمران" },
  },
  {
    slug: "mechanical-engineering",
    code: "SVC-04",
    title: "مهندسی مکانیک",
    summary:
      "تأسیسات مکانیکی، پایپینگ، تجهیزات فرآیندی و هماهنگی با سایر رشته‌ها.",
    icon: "mechanical",
    cta: { href: "/contact", label: "مشاوره مکانیک" },
  },
  {
    slug: "electrical-engineering",
    code: "SVC-05",
    title: "مهندسی برق",
    summary:
      "طراحی و نظارت سیستم‌های قدرت، روشنایی صنعتی و کنترل الکتریکی.",
    icon: "electrical",
    cta: { href: "/contact", label: "مشاوره برق" },
  },
  {
    slug: "oil-and-gas",
    code: "SVC-06",
    title: "نفت و گاز",
    summary:
      "پشتیبانی مهندسی و اجرایی برای پروژه‌های انرژی، خطوط انتقال و تأسیسات مرتبط.",
    icon: "oil-gas",
    cta: { href: "/contact", label: "مشاوره انرژی" },
  },
  {
    slug: "project-management",
    code: "SVC-07",
    title: "مدیریت پروژه",
    summary:
      "برنامه‌ریزی، کنترل زمان و هزینه، مدیریت ریسک و هماهنگی ذی‌نفعان.",
    icon: "pm",
    cta: { href: "/contact", label: "مشاوره مدیریت پروژه" },
  },
  {
    slug: "consulting",
    code: "SVC-08",
    title: "مشاوره مهندسی",
    summary:
      "امکان‌سنجی، بررسی فنی، بهینه‌سازی طرح و توصیه‌های تخصصی برای تصمیم‌گیری.",
    icon: "consulting",
    cta: { href: "/contact", label: "درخواست مشاوره" },
  },
];

export const servicesMethod = {
  eyebrow: "// METHOD",
  title: "چگونه کار می‌کنیم",
  description: "فرآیند شفاف از شناخت نیاز تا تحویل قابل ممیزی.",
  steps: [
    {
      id: "discover",
      code: "01",
      title: "شناخت و دامنه",
      body: "تعریف محدوده، محدودیت‌ها و اهداف قابل اندازه‌گیری با کارفرما.",
    },
    {
      id: "design",
      code: "02",
      title: "مهندسی و هماهنگی",
      body: "تولید و کنترل مدارک فنی با یکپارچگی بین‌رشته‌ای.",
    },
    {
      id: "execute",
      code: "03",
      title: "اجرا و نظارت",
      body: "پیگیری میدانی، کنترل کیفیت و گزارش وضعیت منظم.",
    },
    {
      id: "handover",
      code: "04",
      title: "تحویل و درس‌آموخته",
      body: "بستن پروژه با مستندات و بازخورد برای پروژه‌های بعدی.",
    },
  ],
} as const;

export const servicesFinalCta = {
  eyebrow: "// CONTACT",
  title: "برای پروژهٔ بعدی‌تان آمادهٔ گفت‌وگو هستیم",
  description:
    "نیاز خود را بگویید تا مسیر خدمت مناسب — از مشاوره تا EPC — مشخص شود.",
  ctas: [
    { href: "/contact", label: "تماس با ما", variant: "primary" as const },
    { href: "/about", label: "درباره کادوس", variant: "secondary" as const },
  ],
} as const;

/** Reserved helper for future detail pages — do not wire dynamic routes yet. */
export function getServiceDetailPath(slug: string): string {
  return `/services/${slug}`;
}
