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
  ResponsiveTable,
  type ResponsiveTableColumn,
} from "@/components/ui/responsive-table";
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

const columns: ResponsiveTableColumn<TicketListItem>[] = [
  {
    id: "subject",
    header: "موضوع",
    headerClassName: "tracking-wider text-ink-soft",
    cell: (ticket, index) => (
      <>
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
      </>
    ),
    card: {
      role: "primary",
      value: (ticket, index) => (
        <>
          <span className="flex items-start gap-2">
            <span
              className="font-mono text-[10px] text-ink-soft"
              data-latin-nums="true"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <span>{ticket.subject}</span>
          </span>
          <p className="mt-0.5 text-xs font-normal text-ink-soft">
            از {displayUserName(ticket.createdBy)}
          </p>
        </>
      ),
    },
  },
  {
    id: "status",
    header: "وضعیت",
    headerClassName: "tracking-wider text-ink-soft",
    cell: (ticket) => (
      <>
        <TicketStatusBadge status={ticket.status} />
        <span className="sr-only">{TICKET_STATUS_LABELS_FA[ticket.status]}</span>
      </>
    ),
    card: {
      role: "secondary",
      value: (ticket) => (
        <>
          <TicketStatusBadge status={ticket.status} />
          <span className="font-mono" data-latin-nums="true">
            {formatTicketDate(ticket.createdAt)}
          </span>
        </>
      ),
    },
  },
  {
    id: "priority",
    header: "اولویت",
    headerClassName: "tracking-wider text-ink-soft",
    cell: (ticket) => (
      <div className="flex flex-wrap items-center gap-1">
        <TicketPriorityBadge priority={ticket.priority} />
        <TicketSlaBadge
          dueAt={ticket.dueAt}
          createdAt={ticket.createdAt}
          status={ticket.status}
        />
      </div>
    ),
    card: {
      role: "field",
      label: "اولویت",
    },
  },
  {
    id: "dueAt",
    header: "موعد",
    headerClassName: "tracking-wider text-ink-soft",
    cellClassName: "font-mono text-xs text-ink-soft",
    cell: (ticket) =>
      ticket.dueAt ? (
        <span className={isTicketOverdue(ticket.dueAt) ? "text-signal" : undefined}>
          {formatTicketDate(ticket.dueAt)}
        </span>
      ) : (
        "—"
      ),
  },
  {
    id: "department",
    header: "دپارتمان",
    headerClassName: "tracking-wider text-ink-soft",
    cellClassName: "text-ink-soft",
    cell: (ticket) => ticket.department.nameFa,
    card: { role: "field", label: "دپارتمان" },
  },
  {
    id: "assigned",
    header: "ارجاع",
    headerClassName: "tracking-wider text-ink-soft",
    cellClassName: "text-ink-soft",
    cell: (ticket) => displayUserName(ticket.assignedTo),
    card: { role: "field", label: "ارجاع" },
  },
  {
    id: "source",
    header: "منبع",
    headerClassName: "tracking-wider text-ink-soft",
    cellClassName: "text-ink-soft",
    cell: (ticket) => TICKET_SOURCE_LABELS_FA[ticket.source],
  },
  {
    id: "createdAt",
    header: "تاریخ",
    headerClassName: "tracking-wider text-ink-soft",
    cellClassName: "font-mono text-xs text-ink-soft",
    cell: (ticket) => formatTicketDate(ticket.createdAt),
  },
];

export function TicketList({ tickets, emptyMessage }: TicketListProps) {
  if (tickets.length === 0) {
    return (
      <Alert tone="info" title="تیکتی نیست">
        {emptyMessage ?? "هنوز تیکتی در صف شما ثبت نشده است."}
      </Alert>
    );
  }

  return (
    <ResponsiveTable
      items={tickets}
      getRowKey={(ticket) => ticket.id}
      getRowHref={(ticket) => `/tickets/${ticket.id}`}
      columns={columns}
      tableClassName="w-full border-collapse text-sm"
      minWidthClassName="min-w-[640px]"
      theadRowClassName="border-b border-ink/20 bg-paper-dim/80 text-start"
      tdClassName="px-3 py-2.5"
    />
  );
}
