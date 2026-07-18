/**
 * Shared conversion CTA copy — Sprint 5.
 * Reused by conversion band, sticky CTA, and page footers.
 */

export const websiteConversionCta = {
  cooperate: {
    eyebrow: "// COOPERATE",
    title: "به شبکهٔ مهندسان کادوس بپیوندید",
    description:
      "درخواست همکاری را از مسیر رسمی ثبت کنید — بدون فرم موازی.",
    primary: { href: "/cooperate", label: "شروع درخواست همکاری" },
    secondary: { href: "/careers", label: "فرصت‌ها" },
  },
  contact: {
    eyebrow: "// CONTACT",
    title: "برای پروژه یا مشاوره آماده‌ایم",
    description: "مسیر ارتباط با تیم مهندسی و واحد ارتباط با مشتریان.",
    primary: { href: "/contact", label: "تماس با ما" },
    secondary: { href: "/services", label: "خدمات" },
  },
  services: {
    eyebrow: "// SERVICES",
    title: "نیاز پروژه‌ای دارید؟",
    description: "از EPC تا مشاوره — حوزهٔ مناسب را انتخاب و با ما گفت‌وگو کنید.",
    primary: { href: "/contact", label: "مشاوره و تماس" },
    secondary: { href: "/projects", label: "نمونه‌کارها" },
  },
} as const;
