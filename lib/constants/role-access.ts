import type { Role } from "@prisma/client";

import { ROLE_LABELS_FA } from "@/lib/constants/roles";

export type RoleAccessRow = {
  role: Role;
  label: string;
  summary: string;
  capabilities: string[];
};

/** Human-readable access matrix for the fixed Role enum (not custom RBAC). */
export const ROLE_ACCESS_MATRIX: RoleAccessRow[] = [
  {
    role: "SUPER_ADMIN",
    label: ROLE_LABELS_FA.SUPER_ADMIN,
    summary: "مالک پلتفرم — دسترسی کامل و کنترل امکانات سایت (مخفی از مشتری).",
    capabilities: [
      "امکانات سایت (feature flags)",
      "کاربران و تغییر نقش",
      "سازمان‌ها / دپارتمان‌ها",
      "تیکت و همکاری‌ها",
      "مالی، حقوق، عملیات",
      "اعلان‌ها، حسابرسی، وب‌سایت",
    ],
  },
  {
    role: "MANAGING_DIRECTOR",
    label: ROLE_LABELS_FA.MANAGING_DIRECTOR,
    summary:
      "بالاترین نقش مشتری — همهٔ مجوزها به‌جز امکانات سایت؛ ماژول‌ها با فلگ فعال محدود می‌شوند.",
    capabilities: [
      "کاربران و نقش‌ها (بدون دیدن مدیر ارشد)",
      "تیکت، همکاری، اعلان، پیام‌رسان",
      "سازمان / شرکت / پروژه / دپارتمان",
      "مالی، حقوق، عملیات، حسابرسی (اگر فعال باشد)",
      "فرم‌ها و CMS وب‌سایت (اگر فعال باشد)",
    ],
  },
  {
    role: "HR_MANAGER",
    label: ROLE_LABELS_FA.HR_MANAGER,
    summary: "منابع انسانی و ساختار سازمان.",
    capabilities: ["سازمان‌ها / دپارتمان‌ها", "حقوق و دستمزد (مسیر HR)"],
  },
  {
    role: "FINANCE_MANAGER",
    label: ROLE_LABELS_FA.FINANCE_MANAGER,
    summary: "مدیریت مالی و مسیر تأیید حقوق.",
    capabilities: ["دفتر مالی", "تأیید / پرداخت حقوق"],
  },
  {
    role: "ACCOUNTANT",
    label: ROLE_LABELS_FA.ACCOUNTANT,
    summary: "ثبت و گزارش مالی.",
    capabilities: ["دفتر مالی", "دوره/پیش‌پرداخت حقوق (محدود)"],
  },
  {
    role: "CRM_SUPPORT_AGENT",
    label: ROLE_LABELS_FA.CRM_SUPPORT_AGENT,
    summary: "پشتیبانی تیکت و بررسی همکاری.",
    capabilities: ["تیکت‌های دپارتمان عمومی", "پایپ‌لاین همکاری‌ها"],
  },
  {
    role: "DEPARTMENT_LEADER",
    label: ROLE_LABELS_FA.DEPARTMENT_LEADER,
    summary: "تیکت‌های دپارتمان‌هایی که اپراتور آن‌هاست.",
    capabilities: ["تیکت‌های دپارتمان خود / ارجاع‌شده"],
  },
  {
    role: "OPERATIONS_MANAGER",
    label: ROLE_LABELS_FA.OPERATIONS_MANAGER,
    summary: "عملیات روزانه کامل.",
    capabilities: ["مأموریت‌ها", "بازدید کارگاه", "تقویم و گزارش عملیات"],
  },
  {
    role: "FIELD_INSPECTOR",
    label: ROLE_LABELS_FA.FIELD_INSPECTOR,
    summary: "بازدید پروژه‌های تخصیص‌داده‌شده.",
    capabilities: ["بازدید کارگاه (پروژه‌های خود)", "تقویم / گزارش محدود"],
  },
  {
    role: "COLLABORATING_ENGINEER",
    label: ROLE_LABELS_FA.COLLABORATING_ENGINEER,
    summary: "مهندس همکار تأییدشده پس از Accept همکاری.",
    capabilities: ["تیکت‌های خودش", "فرم همکاری", "اعلان‌ها / داشبورد تیکت"],
  },
  {
    role: "EXTERNAL_USER",
    label: ROLE_LABELS_FA.EXTERNAL_USER,
    summary: "کاربر بیرونی قبل از تأیید همکاری (OTP).",
    capabilities: ["تیکت‌های خودش", "ثبت درخواست همکاری", "اعلان‌ها"],
  },
];
