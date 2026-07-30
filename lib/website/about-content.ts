/**
 * Static About content — Sprint 3.
 * Future CMS: replace this module’s data source; keep shapes stable.
 */

export type AboutHeroContent = {
  eyebrow: string;
  title: string;
  description: string;
  primaryCta: { href: string; label: string };
  secondaryCta: { href: string; label: string };
};

export type AboutStoryContent = {
  eyebrow: string;
  title: string;
  description: string;
  paragraphs: string[];
};

export type AboutTimelineItem = {
  id: string;
  year: string;
  title: string;
  body: string;
};

export type AboutMissionVision = {
  eyebrow: string;
  title: string;
  description: string;
  mission: { title: string; body: string };
  vision: { title: string; body: string };
};

export type AboutValueItem = {
  id: string;
  code: string;
  title: string;
  body: string;
};

export type AboutPhilosophyContent = {
  eyebrow: string;
  title: string;
  description: string;
  principles: { id: string; title: string; body: string }[];
};

export type AboutManagementContent = {
  eyebrow: string;
  title: string;
  description: string;
  quote: string;
  author: string;
  role: string;
};

export type AboutMilestoneItem = {
  id: string;
  code: string;
  title: string;
  body: string;
};

export const aboutHero: AboutHeroContent = {
  eyebrow: "// ABOUT",
  title: "درباره گروه مهندسین کادوس",
  description:
    "داستان یک مجموعهٔ مهندسی ایرانی که دقت نقشه‌کشی را با تعهد اجرا و مدیریت پروژه پیوند زده است.",
  primaryCta: { href: "/contact", label: "تماس با ما" },
  secondaryCta: { href: "/services", label: "مشاهده خدمات" },
};

export const aboutStory: AboutStoryContent = {
  eyebrow: "// STORY",
  title: "داستان شرکت",
  description:
    "کادوس از نیاز به یک شریک مهندسی قابل اتکا شکل گرفت — تیمی که هم طراحی می‌کند و هم در میدان پاسخ‌گو است.",
  paragraphs: [
    "گروه مهندسین کادوس با تمرکز بر پروژه‌های صنعتی، عمرانی و زیربنایی، خدمات تخصصی را از مرحلهٔ امکان‌سنجی تا نظارت و مدیریت اجرا سازمان‌دهی می‌کند.",
    "هویت ما بر پایهٔ نقشه‌خوانی دقیق، مستندسازی شفاف و هماهنگی بین تیم‌های سازه، مکانیک، برق و مدیریت پروژه بنا شده است.",
    "امروز کادوس به‌عنوان چهرهٔ عمومی یک هلدینگ مهندسی شناخته می‌شود؛ در حالی که عملیات داخلی از طریق پرتال سازمانی جداگانه مدیریت می‌شود.",
  ],
};

export const aboutTimeline: AboutTimelineItem[] = [
  {
    id: "founding",
    year: "۱۳۸۶",
    title: "آغاز فعالیت تخصصی",
    body: "شکل‌گیری هستهٔ اولیهٔ تیم مهندسی با تمرکز بر طراحی و مشاورهٔ سازه‌ای.",
  },
  {
    id: "expansion",
    year: "۱۳۹۲",
    title: "گسترش حوزه‌های صنعتی",
    body: "ورود به پروژه‌های صنعتی و زیربنایی و تقویت ظرفیت نظارت میدانی.",
  },
  {
    id: "epc",
    year: "۱۳۹۷",
    title: "توان EPC و مدیریت یکپارچه",
    body: "توسعهٔ مدل همکاری چندرشته‌ای برای پروژه‌های EPC و هماهنگی پیمانکاران.",
  },
  {
    id: "network",
    year: "۱۴۰۱",
    title: "شبکهٔ متخصصان همکار",
    body: "گسترش بانک مهندسان همکار و مسیر رسمی درخواست همکاری.",
  },
  {
    id: "public-face",
    year: "۱۴۰۵",
    title: "چهرهٔ عمومی دیجیتال",
    body: "راه‌اندازی وب‌سایت رسمی برای معرفی خدمات، پروژه‌های منتخب و ارتباط با مخاطبان.",
  },
];

export const aboutMissionVision: AboutMissionVision = {
  eyebrow: "// PURPOSE",
  title: "ماموریت و چشم‌انداز",
  description: "دو قطب جهت‌گیری استراتژیک کادوس در خدمت کارفرما و تیم‌های تخصصی.",
  mission: {
    title: "ماموریت",
    body: "ارائهٔ راه‌حل‌های مهندسی قابل اتکا، شفاف و زمان‌بند که کیفیت اجرا را با مسئولیت‌پذیری حرفه‌ای پیوند می‌زند.",
  },
  vision: {
    title: "چشم‌انداز",
    body: "تبدیل‌شدن به مرجع قابل اعتماد مهندسی و همکاری تخصصی در سطح ملی، با استانداردهای مستند و فرهنگ بهبود مستمر.",
  },
};

export const aboutValues: AboutValueItem[] = [
  {
    id: "precision",
    code: "VAL-01",
    title: "دقت فنی",
    body: "جزئیات نقشه، تلرانس و کنترل کیفیت نادیده گرفته نمی‌شوند.",
  },
  {
    id: "integrity",
    code: "VAL-02",
    title: "صداقت عملیاتی",
    body: "گزارش وضعیت واقعی پروژه — حتی وقتی خبر دشوار است.",
  },
  {
    id: "safety",
    code: "VAL-03",
    title: "ایمنی و مسئولیت",
    body: "اولویت ایمنی کارگاهی و تعهد به استانداردهای حرفه‌ای.",
  },
  {
    id: "collaboration",
    code: "VAL-04",
    title: "همکاری چندرشته‌ای",
    body: "هماهنگی سازه، مکانیک، برق و مدیریت به‌جای سیلوهای جداگانه.",
  },
  {
    id: "delivery",
    code: "VAL-05",
    title: "تحویل‌پذیری",
    body: "برنامه‌ای که از میدان عبور کند، نه فقط روی کاغذ زیبا باشد.",
  },
  {
    id: "learning",
    code: "VAL-06",
    title: "یادگیری مستمر",
    body: "بازخورد پروژه به فرآیند و استانداردهای بعدی منتقل می‌شود.",
  },
];

export const aboutPhilosophy: AboutPhilosophyContent = {
  eyebrow: "// ENGINEERING",
  title: "فلسفهٔ مهندسی",
  description:
    "مهندسی در کادوس یعنی تصمیم مبتنی بر داده، مستندسازی قابل پیگیری و احترام به محدودیت‌های واقعی اجرا.",
  principles: [
    {
      id: "draw-first",
      title: "نقشه قبل از ادعا",
      body: "هر توصیهٔ فنی باید قابل ارجاع به ضابطه، محاسبه یا مشاهدهٔ میدانی باشد.",
    },
    {
      id: "field-truth",
      title: "حقیقت میدان",
      body: "برنامه بدون بازدید و بازخورد کارگاهی ناقص است؛ وضعیت سایت مرجع تصمیم است.",
    },
    {
      id: "traceability",
      title: "قابلیت ردیابی",
      body: "تغییرات، فرضیات و مسئولیت‌ها باید در طول چرخهٔ پروژه قابل پیگیری بمانند.",
    },
    {
      id: "integration",
      title: "یکپارچگی رشته‌ها",
      body: "تعارضات بین‌رشته‌ای زود شناسایی و در جلسهٔ فنی حل می‌شوند — نه در کارگاه.",
    },
  ],
};

export const aboutManagement: AboutManagementContent = {
  eyebrow: "// LEADERSHIP",
  title: "پیام مدیریت",
  description: "تعهد مدیریت به کیفیت مهندسی و شفافیت در برابر کارفرما و همکاران.",
  quote:
    "ما باور داریم اعتبار یک مجموعهٔ مهندسی از دقت در جزئیات و پاسخ‌گویی در میدان ساخته می‌شود. کادوس برای پروژه‌هایی ساخته شده که به شریک فنی جدی نیاز دارند — نه شعار.",
  author: "مدیریت گروه مهندسین کادوس",
  role: "راهبری استراتژیک و استانداردهای حرفه‌ای",
};

export const aboutMilestones: AboutMilestoneItem[] = [
  {
    id: "m1",
    code: "MS-01",
    title: "پوشش چنداستانی",
    body: "حضور پروژه‌ای در بیش از بیست استان با تیم‌های هماهنگ محلی و مرکزی.",
  },
  {
    id: "m2",
    code: "MS-02",
    title: "بانک متخصصان فعال",
    body: "شبکهٔ مهندسان همکار در رشته‌های سازه، مکانیک، برق و نظارت.",
  },
  {
    id: "m3",
    code: "MS-03",
    title: "چارچوب مدیریت پروژه",
    body: "استقرار فرآیندهای برنامه‌ریزی، کنترل و گزارش‌دهی قابل ممیزی.",
  },
  {
    id: "m4",
    code: "MS-04",
    title: "مسیر رسمی همکاری",
    body: "سامانهٔ درخواست همکاری برای جذب و بررسی شفاف متخصصان.",
  },
];

export const aboutFinalCta = {
  eyebrow: "// NEXT STEP",
  title: "آماده‌اید با کادوس گفت‌وگو کنید؟",
  description:
    "برای معرفی پروژه، دریافت مشاوره یا آشنایی بیشتر با خدمات، با ما در تماس باشید.",
  ctas: [
    { href: "/contact", label: "تماس با ما", variant: "primary" as const },
    { href: "/projects", label: "پروژه‌های منتخب", variant: "secondary" as const },
    { href: "/cooperate", label: "درخواست همکاری", variant: "signal" as const },
  ],
} as const;
