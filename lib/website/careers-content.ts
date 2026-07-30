/**
 * Static Careers content — Sprint 4.
 * Talent marketing only; applications stay on existing `/cooperate`.
 * Future CMS: replace this module’s data source; keep shapes stable.
 */

export type CareersHeroContent = {
  eyebrow: string;
  title: string;
  description: string;
  primaryCta: { href: string; label: string };
  secondaryCta: { href: string; label: string };
};

export type CareerWhyItem = {
  id: string;
  code: string;
  title: string;
  body: string;
};

export type CareerCultureItem = {
  id: string;
  title: string;
  body: string;
};

export type CareerBenefitItem = {
  id: string;
  code: string;
  title: string;
  body: string;
};

export type RecruitmentStep = {
  id: string;
  code: string;
  title: string;
  body: string;
};

export const careersHero: CareersHeroContent = {
  eyebrow: "// CAREERS",
  title: "همکاری با گروه مهندسین کادوس",
  description:
    "اگر مهندس، ناظر یا متخصص اجرایی هستید، مسیر رسمی همکاری از اینجا آغاز می‌شود — بدون فرم موازی؛ ثبت‌نام در سامانهٔ موجود.",
  primaryCta: { href: "/cooperate", label: "شروع درخواست همکاری" },
  secondaryCta: { href: "/about", label: "درباره کادوس" },
};

export const careersWhy = {
  eyebrow: "// WHY KADOOS",
  title: "چرا با کادوس کار کنید",
  description: "ترکیب پروژه‌های واقعی، استاندارد مهندسی و مسیر شفاف همکاری.",
  items: [
    {
      id: "real-projects",
      code: "01",
      title: "پروژه‌های واقعی",
      body: "حضور در سایت، کارخانه و زیربنا — نه فقط طراحی روی کاغذ.",
    },
    {
      id: "multidiscipline",
      code: "02",
      title: "تیم چندرشته‌ای",
      body: "همکاری سازه، مکانیک، برق و مدیریت پروژه در یک چارچوب واحد.",
    },
    {
      id: "clear-path",
      code: "03",
      title: "مسیر شفاف",
      body: "درخواست رسمی، بررسی منابع انسانی و بازخورد از طریق سامانه.",
    },
    {
      id: "growth",
      code: "04",
      title: "رشد حرفه‌ای",
      body: "یادگیری از پروژه‌های متنوع و استانداردهای مستند اجرایی.",
    },
  ] satisfies CareerWhyItem[],
} as const;

export const careersCulture = {
  eyebrow: "// CULTURE",
  title: "فرهنگ سازمانی",
  description: "فرهنگ کادوس بر دقت فنی، مسئولیت‌پذیری و احترام به حقیقت میدان استوار است.",
  items: [
    {
      id: "precision",
      title: "دقت قبل از ادعا",
      body: "هر توصیهٔ فنی باید قابل ارجاع به ضابطه، محاسبه یا مشاهده باشد.",
    },
    {
      id: "honesty",
      title: "شفافیت عملیاتی",
      body: "وضعیت واقعی پروژه گزارش می‌شود — حتی وقتی خبر دشوار است.",
    },
    {
      id: "respect",
      title: "احترام متقابل",
      body: "همکاران، کارفرما و تیم‌های میدانی با احترام حرفه‌ای همراهی می‌شوند.",
    },
    {
      id: "safety",
      title: "ایمنی اول",
      body: "ایمنی کارگاهی و استانداردهای حرفه‌ای بر سرعت بی‌پایه اولویت دارد.",
    },
  ] satisfies CareerCultureItem[],
} as const;

export const careersBenefits = {
  eyebrow: "// BENEFITS",
  title: "مزایای همکاری",
  description: "آنچه متخصصان همکار در شبکهٔ کادوس تجربه می‌کنند.",
  items: [
    {
      id: "network",
      code: "BN-01",
      title: "شبکهٔ تخصصی",
      body: "دسترسی به پروژه‌ها و تیم‌های مهندسی در حوزه‌های مختلف.",
    },
    {
      id: "process",
      code: "BN-02",
      title: "فرآیند رسمی",
      body: "ثبت و پیگیری درخواست از مسیر استاندارد `/cooperate`.",
    },
    {
      id: "feedback",
      code: "BN-03",
      title: "بازخورد ساختاریافته",
      body: "بررسی توسط تیم منابع انسانی و CRM با مراحل مشخص.",
    },
    {
      id: "variety",
      code: "BN-04",
      title: "تنوع پروژه‌ای",
      body: "فرصت کار در پروژه‌های صنعتی، عمرانی و زیربنایی.",
    },
    {
      id: "docs",
      code: "BN-05",
      title: "استاندارد مستند",
      body: "کار با مدارک فنی و فرآیندهای قابل ممیزی.",
    },
    {
      id: "identity",
      code: "BN-06",
      title: "هویت مهندسی",
      body: "همکاری با مجموعه‌ای که دقت نقشه‌کشی را جدی می‌گیرد.",
    },
  ] satisfies CareerBenefitItem[],
} as const;

export const careersProcess = {
  eyebrow: "// PROCESS",
  title: "فرآیند جذب و همکاری",
  description:
    "مراحل از آشنایی تا ثبت درخواست — فرم همکاری موجود است و در این صفحه تکرار نمی‌شود.",
  steps: [
    {
      id: "learn",
      code: "01",
      title: "آشنایی",
      body: "خدمات، پروژه‌ها و فرهنگ کادوس را در وب‌سایت مرور کنید.",
    },
    {
      id: "apply",
      code: "02",
      title: "ثبت درخواست",
      body: "از مسیر «همکاری با ما» وارد فرم موجود شوید و اطلاعات را تکمیل کنید.",
    },
    {
      id: "review",
      code: "03",
      title: "بررسی",
      body: "تیم منابع انسانی و CRM درخواست را در سامانهٔ داخلی بررسی می‌کند.",
    },
    {
      id: "interview",
      code: "04",
      title: "مصاحبه / هماهنگی",
      body: "در صورت نیاز، مصاحبه یا هماهنگی تخصصی انجام می‌شود.",
    },
    {
      id: "cooperate",
      code: "05",
      title: "همکاری",
      body: "پس از تأیید، مسیر همکاری و دسترسی‌های لازم تعریف می‌شود.",
    },
  ] satisfies RecruitmentStep[],
} as const;

export const careersFinalCta = {
  eyebrow: "// APPLY",
  title: "آمادهٔ ثبت درخواست هستید؟",
  description:
    "فرم همکاری در مسیر موجود فعال است. این صفحه فقط معرفی فرصت‌هاست — فرم را اینجا تکرار نکرده‌ایم.",
  ctas: [
    { href: "/cooperate", label: "شروع درخواست همکاری", variant: "signal" as const },
    { href: "/faq", label: "پرسش‌های متداول", variant: "secondary" as const },
    { href: "/contact", label: "تماس با ما", variant: "ghost" as const },
  ],
} as const;
