import Link from "next/link";
import type { SiteVisitStatus, VisitDiscipline } from "@prisma/client";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  SITE_VISIT_STATUS_LABELS_FA,
  VISIT_DISCIPLINE_LABELS_FA,
} from "@/lib/constants/operations";

export type SiteVisitRow = {
  id: string;
  status: SiteVisitStatus;
  discipline: VisitDiscipline;
  scheduledAt: Date | string | null;
  createdAt: Date | string;
  project: { id: string; name: string; code: string | null };
  createdBy: { name: string | null; mobile: string };
  report: { id: string } | null;
};

type Props = { items: SiteVisitRow[] };

export function SiteVisitTable({ items }: Props) {
  if (items.length === 0) {
    return (
      <Alert tone="info" title="بازدیدی نیست">
        با این فیلتر موردی یافت نشد.
      </Alert>
    );
  }

  return (
    <div className="overflow-x-auto border border-ink/20">
      <table className="w-full min-w-[720px] text-sm">
        <thead>
          <tr className="border-b border-ink/20 bg-paper-dim/70 text-start">
            <th className="px-3 py-2 font-mono text-[10px] font-normal">پروژه</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">رشته</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">وضعیت</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">زمان‌بندی</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">گزارش</th>
          </tr>
        </thead>
        <tbody>
          {items.map((row) => (
            <tr
              key={row.id}
              className="border-b border-ink/10 hover:bg-paper-dim/40"
            >
              <td className="px-3 py-2">
                <Link
                  href={`/admin/site-visits/${row.id}`}
                  className="underline-offset-2 hover:underline"
                >
                  {row.project.name}
                </Link>
                {row.project.code ? (
                  <p
                    className="font-mono text-[10px] text-ink-soft"
                    data-latin-nums="true"
                  >
                    {row.project.code}
                  </p>
                ) : null}
              </td>
              <td className="px-3 py-2 text-ink-soft">
                {VISIT_DISCIPLINE_LABELS_FA[row.discipline]}
              </td>
              <td className="px-3 py-2">
                <Badge>{SITE_VISIT_STATUS_LABELS_FA[row.status]}</Badge>
              </td>
              <td
                className="px-3 py-2 font-mono text-xs text-ink-soft"
                data-latin-nums="true"
              >
                {row.scheduledAt
                  ? new Intl.DateTimeFormat("fa-IR").format(
                      new Date(row.scheduledAt),
                    )
                  : "—"}
              </td>
              <td className="px-3 py-2 text-xs text-ink-soft">
                {row.report ? "دارد" : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
