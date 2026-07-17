import {
  ExpenseCategory,
  IncomeCategory,
  MissionAgency,
  PaymentMethod,
  TransactionEventType,
  TransactionSource,
  TransactionType,
  VisitDiscipline,
} from "@prisma/client";
import { z } from "zod";

export const transactionTypeSchema = z.nativeEnum(TransactionType);
export const paymentMethodSchema = z.nativeEnum(PaymentMethod);
export const incomeCategorySchema = z.nativeEnum(IncomeCategory);
export const expenseCategorySchema = z.nativeEnum(ExpenseCategory);
export const missionAgencySchema = z.nativeEnum(MissionAgency);
export const visitDisciplineSchema = z.nativeEnum(VisitDiscipline);

export const TRANSACTION_TYPE_LABELS_FA: Record<TransactionType, string> = {
  INCOME: "درآمد",
  EXPENSE: "هزینه",
};

export const PAYMENT_METHOD_LABELS_FA: Record<PaymentMethod, string> = {
  CHECK: "چک",
  CASH: "نقد",
};

export const INCOME_CATEGORY_LABELS_FA: Record<IncomeCategory, string> = {
  OWNER_PAYMENT: "پرداخت مالکان",
  DESIGN_ATELIER: "درآمد آتلیه طراحی",
  SUPERVISION_RENEWAL: "حق‌الزحمه تمدید نظارت",
};

export const EXPENSE_CATEGORY_LABELS_FA: Record<ExpenseCategory, string> = {
  STAFF_SALARY: "حقوق و دستمزد پرسنل",
  LICENSE_SCORE_ENGINEERS: "پرداخت به مهندسان امتیازآور پروانه",
  SAJAT_RANKING_ENGINEERS: "پرداخت به مهندسان رتبه‌بندی سازمان برنامه (سجات)",
};

export const TRANSACTION_SOURCE_LABELS_FA: Record<TransactionSource, string> = {
  MANUAL: "دستی",
  PAYROLL: "حقوق",
};

export const TRANSACTION_EVENT_LABELS_FA: Record<TransactionEventType, string> = {
  CREATED: "ایجاد",
  UPDATED: "ویرایش",
  NOTE_ADDED: "یادداشت جدید",
  NOTE_UPDATED: "ویرایش یادداشت",
  FILE_ADDED: "افزودن فایل",
  FILE_REMOVED: "حذف فایل",
  VOIDED: "ابطال",
};

export const MISSION_AGENCY_LABELS_FA: Record<MissionAgency, string> = {
  INSURANCE: "بیمه",
  TAX: "دارایی / مالیات",
  ENGINEERING_ORG: "نظام مهندسی",
  COMPANY_REGISTRY: "ثبت شرکت‌ها",
  OTHER: "سایر",
};

export const VISIT_DISCIPLINE_LABELS_FA: Record<VisitDiscipline, string> = {
  STRUCTURE: "سازه",
  ARCHITECTURE: "معماری",
  ELECTRICAL: "برق",
  MECHANICAL: "مکانیک",
  GENERAL: "امور عمومی",
};
