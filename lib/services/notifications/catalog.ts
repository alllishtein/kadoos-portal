import type {
  NotificationCategory,
  NotificationChannel,
  NotificationEventKey,
} from "@prisma/client";

export type ChannelTemplateDefaults = {
  subject?: string;
  titleTemplate?: string;
  bodyTemplate: string;
};

export type CatalogEntry = {
  category: NotificationCategory;
  defaultChannels: NotificationChannel[];
  requiredVars: string[];
  defaults: Partial<
    Record<Exclude<NotificationChannel, "PUSH">, ChannelTemplateDefaults>
  >;
};

function entry(
  category: NotificationCategory,
  requiredVars: string[],
  title: string,
  body: string,
  extraChannels: NotificationChannel[] = ["SMS", "EMAIL"],
): CatalogEntry {
  const defaults: CatalogEntry["defaults"] = {
    IN_APP: { titleTemplate: title, bodyTemplate: body },
  };
  if (extraChannels.includes("SMS")) {
    defaults.SMS = { bodyTemplate: body };
  }
  if (extraChannels.includes("EMAIL")) {
    defaults.EMAIL = {
      subject: title,
      titleTemplate: title,
      bodyTemplate: body,
    };
  }
  return {
    category,
    defaultChannels: ["IN_APP", ...extraChannels],
    requiredVars,
    defaults,
  };
}

export const NOTIFICATION_CATALOG: Record<NotificationEventKey, CatalogEntry> =
  {
    SYSTEM_TEST: entry(
      "SYSTEM",
      ["message"],
      "اعلان آزمایشی",
      "{{message}}",
    ),
    TICKET_CREATED: {
      category: "TICKET",
      requiredVars: [
        "ticketId",
        "subject",
        "body",
        "priority",
        "departmentName",
        "creatorName",
      ],
      defaultChannels: ["IN_APP", "SMS", "EMAIL"],
      defaults: {
        IN_APP: {
          titleTemplate: "تیکت جدید",
          bodyTemplate:
            "تیکت «{{subject}}» توسط {{creatorName}} ثبت شد.\nاولویت: {{priority}}\nدپارتمان: {{departmentName}}\n\n{{body}}",
        },
        SMS: {
          bodyTemplate: "تیکت جدید: «{{subject}}»",
        },
        EMAIL: {
          subject: "تیکت جدید: {{subject}}",
          titleTemplate: "تیکت جدید",
          bodyTemplate:
            "تیکت جدید ثبت شد.\n\nموضوع: {{subject}}\nاولویت: {{priority}}\nدپارتمان: {{departmentName}}\nثبت‌کننده: {{creatorName}}\n\nمتن درخواست:\n{{body}}",
        },
      },
    },
    TICKET_ASSIGNED: entry(
      "TICKET",
      ["ticketId", "subject"],
      "اختصاص تیکت",
      "تیکت «{{subject}}» به شما اختصاص یافت.",
    ),
    TICKET_REASSIGNED: entry(
      "TICKET",
      ["ticketId", "subject"],
      "تغییر مسئول تیکت",
      "مسئول تیکت «{{subject}}» تغییر کرد.",
    ),
    TICKET_REPLY: entry(
      "TICKET",
      ["ticketId", "subject"],
      "پاسخ جدید",
      "پاسخ جدیدی روی تیکت «{{subject}}» ثبت شد.",
    ),
    TICKET_STAFF_REPLIED: {
      category: "TICKET",
      requiredVars: [
        "ticketId",
        "subject",
        "requesterName",
        "replyAuthorName",
      ],
      defaultChannels: ["IN_APP", "EMAIL"],
      defaults: {
        IN_APP: {
          titleTemplate: "پاسخ به تیکت شما",
          bodyTemplate:
            "کاربر گرامی {{requesterName}}، تیکت شما با موضوع «{{subject}}» توسط همکار ما {{replyAuthorName}} پاسخ داده شد.",
        },
        EMAIL: {
          subject: "پاسخ به تیکت: {{subject}}",
          titleTemplate: "پاسخ به تیکت شما",
          bodyTemplate:
            "کاربر گرامی {{requesterName}}،\nتیکت شما با موضوع «{{subject}}» توسط همکار ما {{replyAuthorName}} پاسخ داده شد.",
        },
      },
    },
    TICKET_STATUS_CHANGED: entry(
      "TICKET",
      ["ticketId", "subject", "status"],
      "وضعیت تیکت",
      "وضعیت تیکت «{{subject}}» به {{status}} تغییر کرد.",
    ),
    TICKET_SLA_AT_RISK: entry(
      "TICKET",
      ["ticketId", "subject"],
      "تیکت نزدیک به سررسید",
      "تیکت «{{subject}}» در پنجره خطر SLA است.",
    ),
    TICKET_SLA_BREACHED: entry(
      "TICKET",
      ["ticketId", "subject"],
      "نقض مهلت تیکت",
      "مهلت تیکت «{{subject}}» سپری شد و به مدیر دپارتمان ارجاع شد.",
    ),
    RECRUITMENT_SUBMITTED: entry(
      "RECRUITMENT",
      ["submissionId"],
      "درخواست همکاری جدید",
      "یک درخواست همکاری جدید ثبت شد.",
    ),
    RECRUITMENT_ASSIGNED: entry(
      "RECRUITMENT",
      ["submissionId"],
      "اختصاص بررسی",
      "یک درخواست همکاری برای بررسی به شما اختصاص یافت.",
    ),
    RECRUITMENT_STATUS_CHANGED: entry(
      "RECRUITMENT",
      ["submissionId", "status"],
      "وضعیت همکاری",
      "وضعیت درخواست همکاری به {{status}} تغییر کرد.",
    ),
    RECRUITMENT_INTERVIEW_SCHEDULED: entry(
      "RECRUITMENT",
      ["submissionId", "when"],
      "زمان‌بندی مصاحبه",
      "مصاحبه برای {{when}} زمان‌بندی شد.",
    ),
    TRANSACTION_CREATED: entry(
      "FINANCE",
      ["transactionNumber"],
      "تراکنش جدید",
      "تراکنش {{transactionNumber}} ثبت شد.",
      ["EMAIL"],
    ),
    TRANSACTION_VOIDED: entry(
      "FINANCE",
      ["transactionNumber"],
      "ابطال تراکنش",
      "تراکنش {{transactionNumber}} ابطال شد.",
      ["EMAIL"],
    ),
    MISSION_STATUS_CHANGED: entry(
      "OPERATIONS",
      ["missionId", "status"],
      "وضعیت مأموریت",
      "وضعیت مأموریت به {{status}} تغییر کرد.",
    ),
    MISSION_COMMENT_ADDED: entry(
      "OPERATIONS",
      ["missionId"],
      "نظر مأموریت",
      "نظر جدیدی روی مأموریت ثبت شد.",
      ["SMS"],
    ),
    SITE_VISIT_ASSIGNED: entry(
      "OPERATIONS",
      ["siteVisitId"],
      "اختصاص بازدید",
      "یک بازدید کارگاهی به شما اختصاص یافت.",
    ),
    SITE_VISIT_STATUS_CHANGED: entry(
      "OPERATIONS",
      ["siteVisitId", "status"],
      "وضعیت بازدید",
      "وضعیت بازدید به {{status}} تغییر کرد.",
    ),
    SITE_VISIT_REPORTED: entry(
      "OPERATIONS",
      ["siteVisitId"],
      "گزارش بازدید",
      "گزارش بازدید کارگاهی ثبت شد.",
      ["SMS"],
    ),
    // Catalog entry required for enum completeness; emit via notifyPayrollGenerated (M3).
    PAYROLL_GENERATED: entry(
      "PAYROLL",
      ["runNumber", "periodLabel", "employeeCount", "netTotal"],
      "تولید حقوق",
      "حقوق {{runNumber}} برای دوره {{periodLabel}} تولید شد ({{employeeCount}} نفر، خالص {{netTotal}}).",
      ["EMAIL"],
    ),
    PAYROLL_APPROVED: entry(
      "PAYROLL",
      ["runNumber", "periodLabel", "employeeCount", "netTotal"],
      "تأیید حقوق",
      "حقوق {{runNumber}} برای دوره {{periodLabel}} تأیید شد ({{employeeCount}} نفر، خالص {{netTotal}}).",
      ["EMAIL"],
    ),
    PAYROLL_PAID: entry(
      "PAYROLL",
      ["runNumber", "periodLabel", "amount"],
      "پرداخت حقوق",
      "حقوق {{runNumber}} برای دوره {{periodLabel}} پرداخت شد (مبلغ {{amount}}).",
      ["EMAIL"],
    ),
    // Emit via notifyPayrollPayslipReady after pay commits (P5 M4).
    PAYROLL_PAYSLIP_READY: entry(
      "PAYROLL",
      ["periodLabel", "runNumber", "netAmount", "employeeName"],
      "فیش حقوقی آماده",
      "{{employeeName}} — فیش حقوقی دوره {{periodLabel}} ({{runNumber}}) آماده است — خالص {{netAmount}}.",
      ["EMAIL"],
    ),
    // Website CMS — publish hook only (Sprint 7). IN_APP for SUPER_ADMIN peers.
    WEBSITE_CONTENT_PUBLISHED: entry(
      "SYSTEM",
      ["title", "kind", "slug"],
      "انتشار محتوای وب‌سایت",
      "«{{title}}» ({{kind}} / {{slug}}) منتشر شد.",
      [],
    ),
    MESSAGE_RECEIVED: entry(
      "MESSENGER",
      ["roomName", "authorName", "bodyPreview", "href"],
      "پیام جدید",
      "{{authorName}} در «{{roomName}}»: {{bodyPreview}}",
      [],
    ),
    // Personal Tasks M2 — IN_APP + EMAIL (L2); no SMS. Preferences via TASKS category.
    TASK_REMINDER: {
      category: "TASKS",
      requiredVars: ["taskTitle", "dueAtLabel", "href"],
      defaultChannels: ["IN_APP", "EMAIL"],
      defaults: {
        IN_APP: {
          titleTemplate: "یادآور کار",
          bodyTemplate:
            "یادآور: «{{taskTitle}}» — مهلت: {{dueAtLabel}}",
        },
        EMAIL: {
          subject: "یادآور کار: {{taskTitle}}",
          titleTemplate: "یادآور کار",
          bodyTemplate:
            "یادآور کار شخصی\n\nعنوان: {{taskTitle}}\nمهلت: {{dueAtLabel}}\n\nمشاهده: {{href}}",
        },
      },
    },
    TEAM_TASK_ASSIGNED: entry(
      "TEAM_TASKS",
      ["taskTitle", "assigneeName", "href"],
      "کار تیمی ارجاع شد",
      "«{{taskTitle}}» به {{assigneeName}} ارجاع شد.\n{{href}}",
      ["EMAIL"],
    ),
    TEAM_TASK_STATUS_CHANGED: entry(
      "TEAM_TASKS",
      ["taskTitle", "statusLabel", "href"],
      "وضعیت کار تیمی تغییر کرد",
      "«{{taskTitle}}» — {{statusLabel}}\n{{href}}",
      ["EMAIL"],
    ),
    TEAM_TASK_COMMENT_ADDED: entry(
      "TEAM_TASKS",
      ["taskTitle", "authorName", "bodyPreview", "href"],
      "شرح جدید روی کار تیمی",
      "{{authorName}} روی «{{taskTitle}}»: {{bodyPreview}}\n{{href}}",
      ["EMAIL"],
    ),
    TEAM_TASK_REMINDER: {
      category: "TEAM_TASKS",
      requiredVars: ["taskTitle", "dueAtLabel", "href"],
      defaultChannels: ["IN_APP", "EMAIL"],
      defaults: {
        IN_APP: {
          titleTemplate: "یادآور کار تیمی",
          bodyTemplate:
            "یادآور: «{{taskTitle}}» — مهلت: {{dueAtLabel}}",
        },
        EMAIL: {
          subject: "یادآور کار تیمی: {{taskTitle}}",
          titleTemplate: "یادآور کار تیمی",
          bodyTemplate:
            "یادآور کار تیمی\n\nعنوان: {{taskTitle}}\nمهلت: {{dueAtLabel}}\n\nمشاهده: {{href}}",
        },
      },
    },
  };
