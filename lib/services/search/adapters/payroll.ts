import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { PAYROLL_RUN_STATUS_LABELS_FA } from "@/lib/constants/payroll";
import {
  SEARCH_PER_DOMAIN_CAP,
  scoreHit,
  snippet,
  type SearchEntityType,
  type SearchHit,
} from "../dto";
import { canSearchPayroll } from "../permissions";

export async function searchPayroll(
  actor: Actor,
  q: string,
  types?: SearchEntityType[],
): Promise<SearchHit[]> {
  if (!canSearchPayroll(actor.role)) return [];

  const wantEmployees = !types || types.includes("EMPLOYEE");
  const wantRuns = !types || types.includes("PAYROLL_RUN");
  const hits: SearchHit[] = [];

  const [employees, runs] = await Promise.all([
    wantEmployees
      ? prisma.employeeProfile.findMany({
          where: {
            OR: [
              { id: { contains: q, mode: "insensitive" } },
              { employeeNumber: { contains: q, mode: "insensitive" } },
              { user: { name: { contains: q, mode: "insensitive" } } },
              { user: { mobile: { contains: q } } },
            ],
          },
          select: {
            id: true,
            employeeNumber: true,
            isPayrollActive: true,
            updatedAt: true,
            user: { select: { name: true, mobile: true } },
            department: { select: { nameFa: true } },
          },
          orderBy: { updatedAt: "desc" },
          take: SEARCH_PER_DOMAIN_CAP,
        })
      : Promise.resolve([]),
    wantRuns
      ? prisma.payrollRun.findMany({
          where: {
            OR: [
              { id: { contains: q, mode: "insensitive" } },
              { runNumber: { contains: q, mode: "insensitive" } },
              { notes: { contains: q, mode: "insensitive" } },
              { period: { label: { contains: q, mode: "insensitive" } } },
            ],
          },
          select: {
            id: true,
            runNumber: true,
            status: true,
            notes: true,
            updatedAt: true,
            period: { select: { label: true } },
          },
          orderBy: { updatedAt: "desc" },
          take: SEARCH_PER_DOMAIN_CAP,
        })
      : Promise.resolve([]),
  ]);

  for (const row of employees) {
    const title = row.user.name?.trim() || row.employeeNumber;
    hits.push({
      id: row.id,
      type: "EMPLOYEE",
      title,
      subtitle: [
        row.employeeNumber,
        row.department?.nameFa,
        row.isPayrollActive ? null : "غیرفعال",
      ]
        .filter(Boolean)
        .join(" · "),
      description: snippet(row.user.mobile),
      href: `/admin/payroll/employees/${row.id}`,
      score: scoreHit("EMPLOYEE", q, title, [
        row.employeeNumber,
        row.user.name,
        row.user.mobile,
      ]),
    });
  }

  for (const row of runs) {
    hits.push({
      id: row.id,
      type: "PAYROLL_RUN",
      title: row.runNumber,
      subtitle: `${PAYROLL_RUN_STATUS_LABELS_FA[row.status]} · ${row.period.label}`,
      description: snippet(row.notes),
      href: `/admin/payroll/runs/${row.id}`,
      score: scoreHit("PAYROLL_RUN", q, row.runNumber, [
        row.period.label,
        row.notes,
      ]),
    });
  }

  return hits;
}
