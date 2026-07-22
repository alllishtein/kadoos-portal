import {
  FIELD_MISSION_STATUS_LABELS_FA,
  MISSION_AGENCY_LABELS_FA,
} from "@/lib/constants/operations";
import type { Actor } from "@/lib/services/crm/visibility";
import { createCsvStream } from "@/lib/utils/csv-stream";
import { formatPersianDate } from "@/lib/utils/persian-date";
import { assertOperationsExportAccess } from "../calendar/permissions";
import { getOperationsBreakdown } from "./breakdown";
import { getOverdueMissions } from "./overdue";
import { getOperationsSummary } from "./summary";

export async function exportOperationsSummaryCsv(actor: Actor, raw: unknown) {
  await assertOperationsExportAccess(actor);
  const [summary, breakdown] = await Promise.all([
    getOperationsSummary(actor, raw),
    getOperationsBreakdown(actor, raw),
  ]);

  function* rows(): Generator<unknown[]> {
    yield ["شاخص", "مقدار"];
    yield ["از تاریخ", formatPersianDate(summary.range.from)];
    yield ["تا تاریخ", formatPersianDate(summary.range.to)];
    yield ["تعداد مأموریت", summary.missions.total];
    yield ["مأموریت انجام‌شده", summary.missions.completed];
    yield ["نرخ اتمام مأموریت", `${summary.missions.completionRate}%`];
    yield ["تعداد بازدید", summary.siteVisits.total];
    yield ["بازدید گزارش‌شده", summary.siteVisits.reported];
    yield ["بازدید بسته", summary.siteVisits.closed];
    yield ["نرخ بستن بازدید", `${summary.siteVisits.closureRate}%`];
    yield [];
    yield ["پروژه", "کد پروژه", "تعداد بازدید"];
    for (const project of breakdown.projects) {
      yield [project.projectName, project.projectCode, project.total];
    }
  }

  return {
    fileName: "operations-summary.csv",
    stream: createCsvStream(rows()),
  };
}

export async function exportOverdueMissionsCsv(actor: Actor, raw: unknown) {
  await assertOperationsExportAccess(actor);
  const report = await getOverdueMissions(actor, raw);

  function* rows(): Generator<unknown[]> {
    yield [
      "شناسه",
      "سازمان مقصد",
      "شرکت",
      "وضعیت",
      "تاریخ برنامه",
      "روز تأخیر",
      "مسئول ایجاد",
      "شرکت‌کنندگان",
    ];
    for (const item of report.items) {
      yield [
        item.id,
        MISSION_AGENCY_LABELS_FA[item.agency],
        item.company?.name ?? item.companyLabel ?? "—",
        FIELD_MISSION_STATUS_LABELS_FA[item.status],
        item.scheduledAt ? formatPersianDate(item.scheduledAt) : "—",
        item.overdueDays,
        item.createdBy.name ?? item.createdBy.mobile,
        item.participants
          .map(({ user }) => user.name ?? user.mobile)
          .join("، "),
      ];
    }
  }

  return {
    fileName: "overdue-missions.csv",
    stream: createCsvStream(rows()),
  };
}

export async function exportInspectorWorkloadCsv(actor: Actor, raw: unknown) {
  await assertOperationsExportAccess(actor);
  const report = await getOperationsBreakdown(actor, raw);

  function* rows(): Generator<unknown[]> {
    yield [
      "بازرس",
      "تعداد مأموریت",
      "تعداد بازدید",
      "بازدید باز",
      "مجموع کار",
    ];
    for (const row of report.inspectorWorkload) {
      yield [
        row.inspectorName,
        row.missionCount,
        row.siteVisitCount,
        row.openSiteVisitCount,
        row.missionCount + row.siteVisitCount,
      ];
    }
  }

  return {
    fileName: "inspector-workload.csv",
    stream: createCsvStream(rows()),
  };
}
