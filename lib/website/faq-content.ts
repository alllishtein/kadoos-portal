/**
 * Static FAQ content — Sprint 4.
 * Future CMS: replace this module’s data source; keep shapes stable.
 */

export type FaqCategoryId =
  | "company"
  | "services"
  | "recruitment"
  | "projects"
  | "general";

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export type FaqCategory = {
  id: FaqCategoryId;
  code: string;
  title: string;
  description: string;
  items: FaqItem[];
};

export type FaqHeroContent = {
  eyebrow: string;
  title: string;
  description: string;
  primaryCta: { href: string; label: string };
  secondaryCta: { href: string; label: string };
};

export const faqHero: FaqHeroContent = {
  eyebrow: "// FAQ",
  title: "پرسش‌های متداول",
  description:
    "پاسخ‌های کوتاه دربارهٔ شرکت، خدمات، همکاری، پروژه‌ها و موارد عمومی. اگر پاسخ را نیافتید با ما تماس بگیرید.",
  primaryCta: { href: "/contact", label: "تماس با ما" },
  secondaryCta: { href: "/cooperate", label: "درخواست همکاری" },
};

export const faqCategories: FaqCategory[] = [
  {
    id: "company",
    code: "FAQ-CO",
    title: "شرکت",
    description: "هویت، دامنه فعالیت و ساختار عمومی کادوس.",
    items: [
      {
        id: "co-1",
        question: "گروه مهندسین کادوس چه فعالیتی دارد؟",
        answer:
          "کادوس خدمات مهندسی، ساخت صنعتی، نظارت و مدیریت پروژه را در حوزه‌های عمران، مکانیک، برق و پروژه‌های صنعتی ارائه می‌دهد.",
      },
      {
        id: "co-2",
        question: "آیا کادوس فقط در تهران فعالیت می‌کند؟",
        answer:
          "خیر. پوشش پروژه‌ای در استان‌های متعدد وجود دارد؛ جزئیات در صفحات خدمات و پروژه‌ها آمده است.",
      },
      {
        id: "co-3",
        question: "پرتال داخلی چیست؟",
        answer:
          "پرتال برای کارکنان و همکاران تأییدشده است و عملیات داخلی (تیکت، مالی، منابع انسانی و…) را پوشش می‌دهد. بازدیدکنندگان عمومی نیازی به ورود ندارند.",
      },
    ],
  },
  {
    id: "services",
    code: "FAQ-SV",
    title: "خدمات",
    description: "حوزه‌های تخصصی و نحوهٔ درخواست مشاوره.",
    items: [
      {
        id: "sv-1",
        question: "چه خدماتی ارائه می‌شود؟",
        answer:
          "از جمله EPC، ساخت صنعتی، مهندسی عمران/مکانیک/برق، نفت و گاز، مدیریت پروژه و مشاوره. فهرست کامل در صفحهٔ خدمات است.",
      },
      {
        id: "sv-2",
        question: "چگونه برای مشاوره پروژه اقدام کنم؟",
        answer:
          "از صفحهٔ تماس یا خدمات، مسیر ارتباط را انتخاب کنید. فرم پیام عمومی به‌زودی اضافه می‌شود؛ فعلاً از تلفن/ایمیل اعلام‌شده استفاده کنید.",
      },
      {
        id: "sv-3",
        question: "آیا جزئیات هر خدمت صفحهٔ جدا دارد؟",
        answer:
          "در نسخهٔ فعلی نمای کلی خدمات آماده است. صفحات جزئیات `/services/[slug]` برای اسپرینت‌های بعدی برنامه‌ریزی شده‌اند.",
      },
    ],
  },
  {
    id: "recruitment",
    code: "FAQ-RC",
    title: "همکاری و جذب",
    description: "مسیر درخواست همکاری و بررسی.",
    items: [
      {
        id: "rc-1",
        question: "چگونه برای همکاری اقدام کنم؟",
        answer:
          "از صفحهٔ فرصت‌ها یا مستقیم از «همکاری با ما» وارد فرم موجود شوید. پس از تکمیل و تأیید هویت، درخواست در سامانه بررسی می‌شود.",
      },
      {
        id: "rc-2",
        question: "آیا باید دوباره در وب‌سایت فرم پر کنم؟",
        answer:
          "خیر. فرم رسمی همان مسیر `/cooperate` است و در صفحات بازاریابی تکرار نمی‌شود.",
      },
      {
        id: "rc-3",
        question: "فرآیند بررسی چقدر طول می‌کشد؟",
        answer:
          "بسته به رشته و حجم درخواست‌ها متفاوت است. پس از ثبت، پیگیری از طریق پیامک یا اعلان‌های سامانه انجام می‌شود.",
      },
    ],
  },
  {
    id: "projects",
    code: "FAQ-PR",
    title: "پروژه‌ها",
    description: "پورتفولیو عمومی در مقابل پروژه‌های عملیاتی.",
    items: [
      {
        id: "pr-1",
        question: "پروژه‌های نمایش‌داده‌شده در سایت چیست؟",
        answer:
          "نمونه‌کارهای عمومی و تحریریه‌ای هستند و به پروژه‌های عملیاتی پرتال داخلی متصل نیستند.",
      },
      {
        id: "pr-2",
        question: "آیا می‌توانم جزئیات کامل یک پروژه را ببینم؟",
        answer:
          "صفحات جزئیات `/projects/[slug]` برای آینده رزرو شده‌اند. فعلاً خلاصه و فیلتر دسته‌بندی در فهرست پروژه‌ها موجود است.",
      },
      {
        id: "pr-3",
        question: "برای پروژهٔ مشابه چگونه اقدام کنم؟",
        answer:
          "از صفحهٔ تماس یا خدمات مسیر استعلام را دنبال کنید تا تیم فنی محدوده را بررسی کند.",
      },
    ],
  },
  {
    id: "general",
    code: "FAQ-GN",
    title: "عمومی",
    description: "سوالات متفرقهٔ بازدیدکنندگان.",
    items: [
      {
        id: "gn-1",
        question: "چگونه گواهینامه‌ها را ببینم؟",
        answer:
          "صفحهٔ گواهینامه‌ها فهرست عمومی مجوزها و مدارک را نشان می‌دهد. دانلود فایل‌ها پس از اتصال به مخزن عمومی فعال می‌شود.",
      },
      {
        id: "gn-2",
        question: "آیا اخبار و وبلاگ فعال است؟",
        answer:
          "زیرساخت مسیرها آماده است؛ محتوای کامل اخبار و وبلاگ در اسپرینت‌های بعدی تکمیل می‌شود.",
      },
      {
        id: "gn-3",
        question: "سوال من اینجا نیست؛ چه کنم؟",
        answer:
          "با صفحهٔ تماس ارتباط بگیرید یا برای همکاری تخصصی از مسیر `/cooperate` اقدام کنید.",
      },
    ],
  },
];

export const faqFinalCta = {
  eyebrow: "// STILL NEED HELP",
  title: "پاسخ را پیدا نکردید؟",
  description: "با ما تماس بگیرید یا اگر متخصص هستید مسیر همکاری را شروع کنید.",
  ctas: [
    { href: "/contact", label: "تماس با ما", variant: "primary" as const },
    { href: "/cooperate", label: "درخواست همکاری", variant: "signal" as const },
  ],
} as const;
