import Link from "next/link";

import { TicketStatusBadge } from "@/components/tickets/ticket-status-badge";
import {
  isTicketOverdue,
  TicketPriorityBadge,
  TicketSlaBadge,
} from "@/components/tickets/ticket-priority-badge";
import {
  displayUserName,
  formatTicketDate,
} from "@/components/tickets/ticket-utils";
import { Alert } from "@/components/ui/alert";
import {
  TICKET_SOURCE_LABELS_FA,
  TICKET_STATUS_LABELS_FA,
} from "@/lib/constants/tickets";
import type { TicketPriority, TicketSource, TicketStatus } from "@prisma/client";

export type TicketListItem = {
  id: string;
  subject: string;
  status: TicketStatus;
  priority: TicketPriority;
  dueAt: Date | string | null;
  source: TicketSource;
  createdAt: Date | string;
  department: { nameFa: string; slug: string };
  createdBy: { name?: string | null; mobile?: string | null };
  assignedTo: { name?: string | null; mobile?: string | null } | null;
};

type TicketListProps = {
  tickets: TicketListItem[];
  emptyMessage?: string;
};

export function TicketList({ tickets, emptyMessage }: TicketListProps) {
  if (tickets.length === 0) {
    return (
      <Alert tone="info" title="تیکتی نیست">
        {emptyMessage ?? "هنوز تیکتی در صف شما ثبت نشده است."}
      </Alert>
    );
  }

  return (
    <div className="overflow-x-auto border border-ink/20">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-ink/20 bg-paper-dim/80 text-start">
            <th className="px-3 py-2 font-mono text-[10px] font-normal tracking-wider text-ink-soft">
              موضوع
            </th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal tracking-wider text-ink-soft">
              وضعیت
            </th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal tracking-wider text-ink-soft">
              اولویت
            </th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal tracking-wider text-ink-soft">
              موعد
            </th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal tracking-wider text-ink-soft">
              دپارتمان
            </th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal tracking-wider text-ink-soft">
              ارجاع
            </th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal tracking-wider text-ink-soft">
              منبع
            </th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal tracking-wider text-ink-soft">
              تاریخ
            </th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket, index) => (
            <tr
              key={ticket.id}
              className="border-b border-ink/10 last:border-b-0 hover:bg-paper-dim/40"
            >
              <td className="px-3 py-2.5">
                <Link
                  href={`/tickets/${ticket.id}`}
                  className="font-medium text-ink underline-offset-2 hover:underline"
                >
                  <span
                    className="me-2 font-mono text-[10px] text-ink-soft"
                    data-latin-nums="true"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {ticket.subject}
                </Link>
                <p className="mt-0.5 text-xs text-ink-soft">
                  از {displayUserName(ticket.createdBy)}
                </p>
              </td>
              <td className="px-3 py-2.5">
                <TicketStatusBadge status={ticket.status} />
                <span className="sr-only">
                  {TICKET_STATUS_LABELS_FA[ticket.status]}
                </span>
              </td>
              <td className="px-3 py-2.5">
                <div className="flex flex-wrap items-center gap-1">
                  <TicketPriorityBadge priority={ticket.priority} />
                  <TicketSlaBadge
                    dueAt={ticket.dueAt}
                    createdAt={ticket.createdAt}
                    status={ticket.status}
                  />
                </div>
              </td>
              <td
                className="px-3 py-2.5 font-mono text-xs text-ink-soft"
                data-latin-nums="true"
              >
                {ticket.dueAt ? (
                  <span className={isTicketOverdue(ticket.dueAt) ? "text-signal" : undefined}>
                    {formatTicketDate(ticket.dueAt)}
                  </span>
                ) : (
                  "—"
                )}
              </td>
              <td className="px-3 py-2.5 text-ink-soft">{ticket.department.nameFa}</td>
              <td className="px-3 py-2.5 text-ink-soft">
                {displayUserName(ticket.assignedTo)}
              </td>
              <td className="px-3 py-2.5 text-ink-soft">
                {TICKET_SOURCE_LABELS_FA[ticket.source]}
              </td>
              <td
                className="px-3 py-2.5 font-mono text-xs text-ink-soft"
                data-latin-nums="true"
              >
                {formatTicketDate(ticket.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
