import Link from "next/link";
import type { FieldMissionStatus, MissionAgency } from "@prisma/client";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  FIELD_MISSION_STATUS_LABELS_FA,
  MISSION_AGENCY_LABELS_FA,
} from "@/lib/constants/operations";

export type MissionRow = {
  id: string;
  agency: MissionAgency;
  status: FieldMissionStatus;
  companyLabel: string | null;
  scheduledAt: Date | string | null;
  createdAt: Date | string;
  company: { name: string } | null;
  createdBy: { name: string | null; mobile: string };
  _count: { comments: number; events: number };
};

type Props = { items: MissionRow[] };

export function MissionTable({ items }: Props) {
  if (items.length === 0) {
    return (
      <Alert tone="info" title="مأموریتی نیست">
        با این فیلتر موردی یافت نشد.
      </Alert>
    );
  }

  return (
    <div className="overflow-x-auto border border-ink/20">
      <table className="w-full min-w-[720px] text-sm">
        <thead>
          <tr className="border-b border-ink/20 bg-paper-dim/70 text-start">
            <th className="px-3 py-2 font-mono text-[10px] font-normal">ارگان</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">وضعیت</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">شرکت</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">زمان‌بندی</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">ایجادکننده</th>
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
                  href={`/admin/missions/${row.id}`}
                  className="underline-offset-2 hover:underline"
                >
                  {MISSION_AGENCY_LABELS_FA[row.agency]}
                </Link>
              </td>
              <td className="px-3 py-2">
                <Badge>{FIELD_MISSION_STATUS_LABELS_FA[row.status]}</Badge>
              </td>
              <td className="px-3 py-2 text-ink-soft">
                {row.company?.name ?? row.companyLabel ?? "—"}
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
              <td className="px-3 py-2 text-ink-soft">
                {row.createdBy.name ?? row.createdBy.mobile}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
