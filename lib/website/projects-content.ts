/**
 * Static public portfolio content — Sprint 3.
 * NEVER connect to ERP CRM `Project` rows.
 * Future CMS: replace this module’s data source; keep shapes stable.
 * Detail routes `/projects/[slug]` are reserved — not built in this sprint.
 */

export type ProjectCategoryId =
  | "all"
  | "industrial"
  | "building"
  | "infrastructure"
  | "energy"
  | "civil";

export type WebsiteProjectItem = {
  /** Future detail path: `/projects/${slug}` */
  slug: string;
  code: string;
  title: string;
  location: string;
  yearLabel: string;
  discipline: string;
  category: Exclude<ProjectCategoryId, "all">;
  summary: string;
  featured?: boolean;
  cta: { href: string; label: string };
};

export type ProjectCategoryFilter = {
  id: ProjectCategoryId;
  label: string;
};

export type ProjectsHeroContent = {
  eyebrow: string;
  title: string;
  description: string;
  primaryCta: { href: string; label: string };
  secondaryCta: { href: string; label: string };
};

export type ProjectStatItem = {
  id: string;
  value: number;
  suffix?: string;
  label: string;
};

export const projectsHero: ProjectsHeroContent = {
  eyebrow: "// PROJECTS",
  title: "پروژه‌های منتخب",
  description:
    "نمونه‌کارهای عمومی و تحریریه‌ای از توان مهندسی کادوس — مستقل از پروژه‌های عملیاتی پرتال داخلی.",
  primaryCta: { href: "/contact", label: "درخواست پروژه مشابه" },
  secondaryCta: { href: "/services", label: "خدمات ما" },
};

export const projectCategories: ProjectCategoryFilter[] = [
  { id: "all", label: "همه" },
  { id: "industrial", label: "صنعتی" },
  { id: "building", label: "ساختمانی" },
  { id: "infrastructure", label: "زیربنایی" },
  { id: "energy", label: "انرژی" },
  { id: "civil", label: "عمرانی" },
];

export const projectStats: ProjectStatItem[] = [
  { id: "featured", value: 12, suffix: "+", label: "پروژهٔ نمایشی" },
  { id: "disciplines", value: 5, label: "حوزهٔ تخصصی" },
  { id: "regions", value: 8, suffix: "+", label: "منطقهٔ پوشش" },
  { id: "years", value: 18, suffix: "+", label: "سال تجربه" },
];

/**
 * Curated public portfolio — editorial only.
 * `slug` is stable for future `/projects/[slug]` pages.
 */
export const websiteProjects: WebsiteProjectItem[] = [
  {
    slug: "industrial-complex-north",
    code: "PRJ-01",
    title: "مجتمع صنعتی شمال",
    location: "گیلان",
    yearLabel: "۱۴۰۳",
    discipline: "صنعتی / سازه",
    category: "industrial",
    summary: "طراحی و نظارت بر توسعهٔ سالن تولید و زیرساخت‌های جانبی.",
    featured: true,
    cta: { href: "/contact", label: "درخواست مشابه" },
  },
  {
    slug: "urban-tower-tehran",
    code: "PRJ-02",
    title: "برج اداری تهران",
    location: "تهران",
    yearLabel: "۱۴۰۲",
    discipline: "ساختمانی",
    category: "building",
    summary: "مدیریت پروژه و کنترل کیفیت اسکلت و نما در فاز اجرا.",
    featured: true,
    cta: { href: "/contact", label: "درخواست مشابه" },
  },
  {
    slug: "pipeline-corridor",
    code: "PRJ-03",
    title: "کریدور خطوط انتقال",
    location: "اصفهان",
    yearLabel: "۱۴۰۱",
    discipline: "زیربنایی",
    category: "infrastructure",
    summary: "هماهنگی مهندسی و بازدیدهای میدانی مسیر انتقال.",
    featured: true,
    cta: { href: "/contact", label: "درخواست مشابه" },
  },
  {
    slug: "plant-upgrade",
    code: "PRJ-04",
    title: "ارتقای کارخانه فرآوری",
    location: "یزد",
    yearLabel: "۱۴۰۰",
    discipline: "صنعتی",
    category: "industrial",
    summary: "مشاوره فنی و برنامه‌ریزی فازبندی نوسازی خطوط.",
    featured: true,
    cta: { href: "/contact", label: "درخواست مشابه" },
  },
  {
    slug: "coastal-substation",
    code: "PRJ-05",
    title: "پست برق ساحلی",
    location: "بوشهر",
    yearLabel: "۱۴۰۲",
    discipline: "برق / انرژی",
    category: "energy",
    summary: "نظارت مهندسی برق و هماهنگی تجهیزات فشار قوی.",
    featured: false,
    cta: { href: "/contact", label: "درخواست مشابه" },
  },
  {
    slug: "municipal-bridge",
    code: "PRJ-06",
    title: "پل شهری جنوب",
    location: "خوزستان",
    yearLabel: "۱۳۹۹",
    discipline: "عمران / سازه",
    category: "civil",
    summary: "کنترل طراحی سازه و نظارت مراحل اجرایی عرشه.",
    featured: false,
    cta: { href: "/contact", label: "درخواست مشابه" },
  },
  {
    slug: "logistics-warehouse",
    code: "PRJ-07",
    title: "انبار لجستیک مرکزی",
    location: "البرز",
    yearLabel: "۱۴۰۳",
    discipline: "صنعتی / ساختمانی",
    category: "industrial",
    summary: "طراحی سازه سبک و برنامه‌ریزی فازبندی ساخت.",
    featured: false,
    cta: { href: "/contact", label: "درخواست مشابه" },
  },
  {
    slug: "water-treatment-line",
    code: "PRJ-08",
    title: "خط تصفیه آب صنعتی",
    location: "کرمان",
    yearLabel: "۱۴۰۱",
    discipline: "مکانیک / زیربنایی",
    category: "infrastructure",
    summary: "هماهنگی مکانیکال و کنترل کیفیت نصب تجهیزات.",
    featured: false,
    cta: { href: "/contact", label: "درخواست مشابه" },
  },
];

export const projectsFeaturedIntro = {
  eyebrow: "// FEATURED",
  title: "پروژه‌های برجسته",
  description: "نمونه‌هایی که تصویر کلی توانمندی کادوس را نشان می‌دهند.",
} as const;

export const projectsCatalogIntro = {
  eyebrow: "// PORTFOLIO",
  title: "فهرست پروژه‌ها",
  description:
    "فیلترها روی محتوای ثابت اعمال می‌شوند؛ اتصال به سامانهٔ پروژه‌های داخلی وجود ندارد.",
} as const;

export const projectsFinalCta = {
  eyebrow: "// SIMILAR WORK",
  title: "پروژهٔ مشابهی در ذهن دارید؟",
  description:
    "جزئیات نیاز خود را بگویید تا تیم فنی مسیر خدمت و تخمین اولیه را مشخص کند.",
  ctas: [
    { href: "/contact", label: "تماس با ما", variant: "primary" as const },
    { href: "/services", label: "مشاهده خدمات", variant: "secondary" as const },
  ],
} as const;

/** Reserved helper for future detail pages — do not wire dynamic routes yet. */
export function getProjectDetailPath(slug: string): string {
  return `/projects/${slug}`;
}

export function filterProjectsByCategory(
  projects: WebsiteProjectItem[],
  category: ProjectCategoryId,
): WebsiteProjectItem[] {
  if (category === "all") {
    return projects;
  }
  return projects.filter((project) => project.category === category);
}

export function getFeaturedProjects(
  projects: WebsiteProjectItem[] = websiteProjects,
): WebsiteProjectItem[] {
  return projects.filter((project) => project.featured);
}
