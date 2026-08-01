/**
 * Catalog of Persian user-guide PDFs (SUPER_ADMIN hub).
 * Source markdown + screenshots live under `راهنمای کاربری/`.
 */

export type UserGuideCatalogItem = {
  slug: string;
  titleFa: string;
  roleCode: string;
  descriptionFa: string;
};

export const USER_GUIDE_CATALOG: UserGuideCatalogItem[] = [
  {
    slug: "index",
    titleFa: "فهرست همه راهنماها",
    roleCode: "—",
    descriptionFa: "صفحه فهرست PDFهای نقش‌های سیستمی",
  },
  {
    slug: "super-admin",
    titleFa: "مدیر ارشد",
    roleCode: "SUPER_ADMIN",
    descriptionFa: "مالک پلتفرم — دسترسی کامل و کنترل امکانات سایت",
  },
  {
    slug: "managing-director",
    titleFa: "مدیرعامل",
    roleCode: "MANAGING_DIRECTOR",
    descriptionFa: "بالاترین نقش مشتری در محدوده قابلیت‌های فعال",
  },
  {
    slug: "hr-manager",
    titleFa: "مدیر منابع انسانی",
    roleCode: "HR_MANAGER",
    descriptionFa: "ساختار سازمان و مسیر حقوق",
  },
  {
    slug: "finance-manager",
    titleFa: "مدیر مالی",
    roleCode: "FINANCE_MANAGER",
    descriptionFa: "دفتر مالی (با ابطال) و حقوق",
  },
  {
    slug: "accountant",
    titleFa: "حسابدار",
    roleCode: "ACCOUNTANT",
    descriptionFa: "ثبت و گزارش مالی بدون ابطال",
  },
  {
    slug: "crm-support-agent",
    titleFa: "پشتیبان CRM",
    roleCode: "CRM_SUPPORT_AGENT",
    descriptionFa: "تیکت دپارتمان و بررسی همکاری",
  },
  {
    slug: "department-leader",
    titleFa: "مسئول دپارتمان",
    roleCode: "DEPARTMENT_LEADER",
    descriptionFa: "تیکت دپارتمان و گفتگوی دپارتمان",
  },
  {
    slug: "operations-manager",
    titleFa: "مدیر عملیات",
    roleCode: "OPERATIONS_MANAGER",
    descriptionFa: "مأموریت، بازدید، تقویم و گزارش",
  },
  {
    slug: "field-inspector",
    titleFa: "ناظر کارگاهی",
    roleCode: "FIELD_INSPECTOR",
    descriptionFa: "بازدید و گزارش عملیات",
  },
  {
    slug: "collaborating-engineer",
    titleFa: "مهندس همکار",
    roleCode: "COLLABORATING_ENGINEER",
    descriptionFa: "پورتال محدود پس از تأیید همکاری",
  },
  {
    slug: "external-user",
    titleFa: "کاربر بیرونی",
    roleCode: "EXTERNAL_USER",
    descriptionFa: "حداقل دسترسی قبل از تأیید همکاری",
  },
];

export const USER_GUIDE_SLUGS = new Set(
  USER_GUIDE_CATALOG.map((item) => item.slug),
);

export function isUserGuideSlug(value: string): boolean {
  return USER_GUIDE_SLUGS.has(value);
}
