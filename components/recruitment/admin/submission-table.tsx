import Link from "next/link";
import type {
  CooperationSubmissionStatus,
  Discipline,
  TicketStatus,
} from "@prisma/client";

import { Alert } from "@/components/ui/alert";
import { COOPERATION_STATUS_LABELS_FA } from "@/lib/constants/cooperation";
import { DISCIPLINE_LABELS_FA } from "@/lib/constants/recruitment";
import { TICKET_STATUS_LABELS_FA } from "@/lib/constants/tickets";

export type SubmissionRow = {
  id: string;
  fullName: string;
  mobile: string;
  discipline: Discipline;
  status: CooperationSubmissionStatus;
  tehranDistrict: string | null;
  createdAt: Date | string;
  tickets: Array<{ id: string; status: TicketStatus }>;
};

type SubmissionTableProps = {
  items: SubmissionRow[];
};

export function SubmissionTable({ items }: SubmissionTableProps) {
  if (items.length === 0) {
    return (
      <Alert tone="info" title="نتیجه‌ای نیست">
        با این فیلتر درخواستی یافت نشد.
      </Alert>
    );
  }

  return (
    <div className="overflow-x-auto border border-ink/20">
      <table className="w-full min-w-[720px] text-sm">
        <thead>
          <tr className="border-b border-ink/20 bg-paper-dim/70 text-start">
            <th className="px-3 py-2 font-mono text-[10px] font-normal">نام</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">رشته</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">وضعیت</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">تیکت</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">تاریخ</th>
          </tr>
        </thead>
        <tbody>
          {items.map((row) => {
            const ticket = row.tickets[0];
            return (
              <tr key={row.id} className="border-b border-ink/10 hover:bg-paper-dim/40">
                <td className="px-3 py-2">
                  <Link
                    href={`/admin/recruitment/${row.id}`}
                    className="font-medium underline-offset-2 hover:underline"
                  >
                    {row.fullName}
                  </Link>
                  <p className="font-mono text-xs text-ink-soft" dir="ltr">
                    {row.mobile}
                  </p>
                </td>
                <td className="px-3 py-2 text-ink-soft">
                  {DISCIPLINE_LABELS_FA[row.discipline]}
                </td>
                <td className="px-3 py-2 text-ink-soft">
                  {COOPERATION_STATUS_LABELS_FA[row.status]}
                </td>
                <td className="px-3 py-2 text-ink-soft">
                  {ticket
                    ? TICKET_STATUS_LABELS_FA[ticket.status]
                    : "—"}
                </td>
                <td className="px-3 py-2 font-mono text-xs text-ink-soft" data-latin-nums="true">
                  {new Intl.DateTimeFormat("fa-IR").format(new Date(row.createdAt))}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
