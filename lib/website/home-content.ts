/**
 * Static Home content — Sprint 2.
 * Future CMS: replace this module’s data source; keep shapes stable.
 */

export type HomeHeroContent = {
  brand: string;
  eyebrow: string;
  title: string;
  description: string;
  primaryCta: { href: string; label: string };
  secondaryCta: { href: string; label: string };
};

export type HomeIntroContent = {
  eyebrow: string;
  title: string;
  description: string;
  whoWeAre: { title: string; body: string };
  mission: { title: string; body: string };
  vision: { title: string; body: string };
};

export type HomeStatItem = {
  id: string;
  value: number;
  suffix?: string;
  label: string;
};

export type HomeServiceItem = {
  slug: string;
  code: string;
  title: string;
  summary: string;
};

export type HomeProjectItem = {
  slug: string;
  code: string;
  title: string;
  location: string;
  discipline: string;
  summary: string;
};

export type HomeWhyItem = {
  id: string;
  title: string;
  body: string;
};

export type HomeNewsItem = {
  slug: string;
  title: string;
  dateLabel: string;
  summary: string;
};

export type HomeFaqItem = {
  id: string;
  question: string;
  answer: string;
};

export const homeHero: HomeHeroContent = {
  brand: "گروه مهندسین کادوس",
  eyebrow: "// KADOOS ENG",
  title: "مهندسی، اجرا و مدیریت پروژه با استاندارد صنعتی",
  description:
    "طراحی، نظارت، ساخت و مدیریت پروژه‌های مهندسی و عمرانی — از ایده تا تحویل، با دقت نقشه‌کشی و تعهد عملیاتی.",
  primaryCta: { href: "/cooperate", label: "درخواست همکاری" },
  secondaryCta: { href: "/about", label: "درباره ما" },
};

export const homeIntro: HomeIntroContent = {
  eyebrow: "// ABOUT",
  title: "معرفی شرکت",
  description:
    "کادوس یک مجموعهٔ مهندسی است که خدمات تخصصی را در مقیاس پروژه و سازمان ارائه می‌دهد.",
  whoWeAre: {
    title: "ما که هستیم",
    body: "گروه مهندسین کادوس با تمرکز بر مهندسی، صنعت، ساخت‌وساز و مدیریت پروژه، تیم‌های تخصصی را برای کارفرمایان و پروژه‌های پیچیده سازمان‌دهی می‌کند.",
  },
  mission: {
    title: "ماموریت",
    body: "ارائهٔ راه‌حل‌های مهندسی قابل اتکا، شفاف و زمان‌بند که کیفیت اجرا را با مسئولیت‌پذیری حرفه‌ای پیوند می‌زند.",
  },
  vision: {
    title: "چشم‌انداز",
    body: "تبدیل‌شدن به مرجع قابل اعتماد مهندسی و همکاری تخصصی در سطح ملی، با استانداردهای مستند و فرهنگ بهبود مستمر.",
  },
};

export const homeStats: HomeStatItem[] = [
  { id: "years", value: 18, suffix: "+", label: "سال تجربه" },
  { id: "projects", value: 240, suffix: "+", label: "پروژهٔ تکمیل‌شده" },
  { id: "engineers", value: 120, suffix: "+", label: "مهندس همکار" },
  { id: "clients", value: 85, suffix: "+", label: "کارفرمای فعال" },
  { id: "provinces", value: 20, suffix: "+", label: "استان تحت پوشش" },
];

export const homeServices: HomeServiceItem[] = [
  {
    slug: "structural-engineering",
    code: "SVC-01",
    title: "مهندسی سازه",
    summary: "طراحی، کنترل و بهینه‌سازی سازه‌های ساختمانی و صنعتی.",
  },
  {
    slug: "project-management",
    code: "SVC-02",
    title: "مدیریت پروژه",
    summary: "برنامه‌ریزی، کنترل هزینه و زمان، و هماهنگی ذی‌نفعان.",
  },
  {
    slug: "construction-supervision",
    code: "SVC-03",
    title: "نظارت و اجرا",
    summary: "نظارت میدانی، کنترل کیفیت و پشتیبانی عملیات کارگاهی.",
  },
  {
    slug: "industrial-services",
    code: "SVC-04",
    title: "خدمات صنعتی",
    summary: "مهندسی کارخانه، تأسیسات و پروژه‌های زیربنایی صنعتی.",
  },
  {
    slug: "technical-consulting",
    code: "SVC-05",
    title: "مشاوره فنی",
    summary: "بررسی فنی، امکان‌سنجی و توصیه‌های تخصصی برای تصمیم‌گیری.",
  },
  {
    slug: "field-operations",
    code: "SVC-06",
    title: "عملیات میدانی",
    summary: "بازدید سایت، گزارش وضعیت و هماهنگی تیم‌های اجرایی.",
  },
];

export const homeProjects: HomeProjectItem[] = [
  {
    slug: "industrial-complex-north",
    code: "PRJ-01",
    title: "مجتمع صنعتی شمال",
    location: "گیلان",
    discipline: "صنعتی / سازه",
    summary: "طراحی و نظارت بر توسعهٔ سالن تولید و زیرساخت‌های جانبی.",
  },
  {
    slug: "urban-tower-tehran",
    code: "PRJ-02",
    title: "برج اداری تهران",
    location: "تهران",
    discipline: "ساختمانی",
    summary: "مدیریت پروژه و کنترل کیفیت اسکلت و نما در فاز اجرا.",
  },
  {
    slug: "pipeline-corridor",
    code: "PRJ-03",
    title: "کریدور خطوط انتقال",
    location: "اصفهان",
    discipline: "زیربنایی",
    summary: "هماهنگی مهندسی و بازدیدهای میدانی مسیر انتقال.",
  },
  {
    slug: "plant-upgrade",
    code: "PRJ-04",
    title: "ارتقای کارخانه فرآوری",
    location: "یزد",
    discipline: "صنعتی",
    summary: "مشاوره فنی و برنامه‌ریزی فازبندی نوسازی خطوط.",
  },
];

export const homeWhyItems: HomeWhyItem[] = [
  {
    id: "experience",
    title: "تجربهٔ عملیاتی",
    body: "سال‌ها حضور در پروژه‌های واقعی — نه فقط طراحی روی کاغذ.",
  },
  {
    id: "quality",
    title: "کیفیت مستند",
    body: "فرآیندهای کنترل کیفیت و گزارش‌دهی شفاف در طول چرخهٔ پروژه.",
  },
  {
    id: "standards",
    title: "استانداردهای مهندسی",
    body: "پایبندی به ضوابط فنی، نقشه‌خوانی دقیق و تصمیم‌گیری مبتنی بر داده.",
  },
  {
    id: "timeline",
    title: "زمان‌بندی واقعی",
    body: "برنامه‌ریزی قابل پیگیری با نگاه میدانی به محدودیت‌های اجرا.",
  },
  {
    id: "support",
    title: "پشتیبانی تخصصی",
    body: "دسترسی به تیم‌های همکار و مسیر همکاری شفاف برای متخصصان.",
  },
  {
    id: "trust",
    title: "اعتماد کارفرما",
    body: "ارتباط مستقیم، پاسخ‌گویی و تعهد به نتیجهٔ قابل اندازه‌گیری.",
  },
];

export const homeRecruitment = {
  eyebrow: "// CAREERS",
  title: "به شبکهٔ مهندسان کادوس بپیوندید",
  description:
    "اگر مهندس، ناظر یا متخصص اجرایی هستید، درخواست همکاری خود را از مسیر رسمی ثبت کنید. بررسی توسط تیم منابع انسانی و CRM انجام می‌شود.",
  primaryCta: { href: "/cooperate", label: "شروع درخواست همکاری" },
  secondaryCta: { href: "/careers", label: "بیشتر بدانید" },
} as const;

export const homeNews: HomeNewsItem[] = [
  {
    slug: "site-launch",
    title: "راه‌اندازی وب‌سایت رسمی گروه مهندسین کادوس",
    dateLabel: "۱۴۰۵/۰۴/۲۷",
    summary: "چهرهٔ عمومی شرکت با معرفی خدمات، پروژه‌ها و مسیر همکاری منتشر شد.",
  },
  {
    slug: "safety-workshop",
    title: "کارگاه ایمنی کارگاهی برای تیم‌های میدانی",
    dateLabel: "۱۴۰۵/۰۳/۱۲",
    summary: "مرور الزامات ایمنی و گزارش‌گیری در پروژه‌های در حال اجرا.",
  },
  {
    slug: "partner-call",
    title: "فراخوان همکاری متخصصان سازه و نظارت",
    dateLabel: "۱۴۰۵/۰۲/۰۵",
    summary: "ثبت‌نام از طریق فرم همکاری برای تکمیل بانک متخصصان فعال.",
  },
];

export const homeFaqPreview: HomeFaqItem[] = [
  {
    id: "faq-1",
    question: "چگونه می‌توانم برای همکاری اقدام کنم؟",
    answer:
      "از صفحهٔ فرصت‌ها یا مستقیم از مسیر «همکاری با ما» وارد فرم شوید. پس از تکمیل و تأیید هویت، درخواست در سامانه بررسی می‌شود.",
  },
  {
    id: "faq-2",
    question: "آیا کادوس فقط در تهران فعالیت می‌کند؟",
    answer:
      "خیر. پوشش پروژه‌ای در استان‌های متعدد وجود دارد؛ جزئیات خدمات و مناطق در صفحات خدمات و پروژه‌ها آمده است.",
  },
  {
    id: "faq-3",
    question: "ورود به پرتال داخلی برای چه کسانی است؟",
    answer:
      "پرتال برای کارکنان، همکاران تأییدشده و کاربران دارای دسترسی است. بازدیدکنندگان عمومی نیازی به ورود ندارند.",
  },
  {
    id: "faq-4",
    question: "چگونه با واحد ارتباط با مشتریان تماس بگیرم؟",
    answer:
      "از صفحهٔ تماس، فرم پیام یا شماره‌های اعلام‌شده استفاده کنید. پاسخ در ساعات اداری پیگیری می‌شود.",
  },
];

export const homeFinalCta = {
  eyebrow: "// NEXT STEP",
  title: "آمادهٔ گفت‌وگو یا همکاری هستید؟",
  description:
    "برای پروژه، مشاوره یا پیوستن به شبکهٔ متخصصان، مسیر مناسب را انتخاب کنید.",
  ctas: [
    { href: "/contact", label: "تماس با ما", variant: "primary" as const },
    { href: "/cooperate", label: "درخواست همکاری", variant: "signal" as const },
    { href: "/about", label: "درباره ما", variant: "secondary" as const },
  ],
} as const;
