import { Role } from "@prisma/client";
import { z } from "zod";

export const roleSchema = z.nativeEnum(Role);

export const ROLE_LABELS_FA: Record<Role, string> = {
  SUPER_ADMIN: "مدیر ارشد",
  ACCOUNTANT: "حسابدار",
  CRM_SUPPORT_AGENT: "پشتیبان CRM",
  DEPARTMENT_LEADER: "مسئول دپارتمان",
  FIELD_INSPECTOR: "ناظر کارگاهی",
  EXTERNAL_USER: "کاربر بیرونی (مهندس همکار)",
  OPERATIONS_MANAGER: "مدیر عملیات",
  HR_MANAGER: "مدیر منابع انسانی",
  FINANCE_MANAGER: "مدیر مالی",
};

export const STAFF_ROLES: Role[] = [
  Role.SUPER_ADMIN,
  Role.ACCOUNTANT,
  Role.CRM_SUPPORT_AGENT,
  Role.DEPARTMENT_LEADER,
  Role.FIELD_INSPECTOR,
  Role.OPERATIONS_MANAGER,
  Role.HR_MANAGER,
  Role.FINANCE_MANAGER,
];
