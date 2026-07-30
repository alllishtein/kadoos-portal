import type { Metadata } from "next";
import Link from "next/link";
import type { TicketPriority, TicketStatus } from "@prisma/client";

import { TicketListBulk } from "@/components/tickets/ticket-list-bulk";
import { TicketListFilters } from "@/components/tickets/ticket-list-filters";
import { Alert } from "@/components/ui/alert";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import {
  canCreateTicket,
  canMutateTicketStatus,
  canReassignTicket,
  ticketWhereForRole,
} from "@/lib/services/crm/visibility";
import { listTicketReassignOptions } from "@/lib/services/tickets/reassign-options";
import { listTickets } from "@/lib/services/tickets/tickets";

export const metadata: Metadata = {
  title: "تیکت‌ها",
};

const STATUS_VALUES: TicketStatus[] = ["OPEN", "PENDING", "CLOSED"];
const PRIORITY_VALUES: TicketPriority[] = ["LOW", "NORMAL", "HIGH", "URGENT"];
const SORT_VALUES = ["created", "due", "priority"] as const;

type PageProps = {
  searchParams: Promise<{
    status?: string;
    priority?: string;
    sort?: string;
    q?: string;
  }>;
};

export default async function TicketsPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  const params = await searchParams;

  const statusFilter =
    params.status && STATUS_VALUES.includes(params.status as TicketStatus)
      ? (params.status as TicketStatus)
      : "all";
  const priorityFilter =
    params.priority && PRIORITY_VALUES.includes(params.priority as TicketPriority)
      ? (params.priority as TicketPriority)
      : "all";
  const sortFilter =
    params.sort && SORT_VALUES.includes(params.sort as (typeof SORT_VALUES)[number])
      ? (params.sort as (typeof SORT_VALUES)[number])
      : "created";
  const q = params.q?.trim() ?? "";

  const whereProbe = await ticketWhereForRole(actor);
  const hasNoAccess =
    "id" in whereProbe && whereProbe.id === "__none__";

  if (hasNoAccess) {
    return (
      <div className="flex flex-col gap-6">
        <SectionHeader
          eyebrow="TICKETS"
          title="تیکت‌ها"
          dwgNo="TKT-00"
          description="این نقش به ماژول تیکت دسترسی ندارد."
        />
        <Alert tone="info" title="بدون دسترسی">
          نقش شما اجازه مشاهده یا ایجاد تیکت را ندارد. در صورت نیاز با مدیر سیستم
          هماهنگ کنید.
        </Alert>
      </div>
    );
  }

  const tickets = await listTickets(actor, {
    take: 50,
    q: q || undefined,
    status: statusFilter !== "all" ? statusFilter : undefined,
    priority: priorityFilter !== "all" ? priorityFilter : undefined,
    sort: sortFilter,
  });

  const canCreate = await canCreateTicket(actor);
  const [canBulkStatus, canBulkReassign] = await Promise.all([
    canMutateTicketStatus(actor),
    canReassignTicket(actor),
  ]);
  const reassignOptions =
    canBulkReassign ? await listTicketReassignOptions() : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <SectionHeader
          eyebrow="TICKETS"
          title="تیکت‌ها"
          dwgNo="TKT-01"
          description="صف تیکت‌های قابل‌مشاهده بر اساس نقش شما."
          className="border-b-0 pb-0"
        />
        {canCreate ? (
          <Link
            href="/tickets/new"
            className="inline-flex h-11 items-center justify-center border border-blueprint bg-blueprint px-4 text-sm font-medium text-paper transition-colors hover:bg-blueprint-deep"
          >
            تیکت جدید
          </Link>
        ) : null}
      </div>

      <TicketListFilters
        current={statusFilter}
        priority={priorityFilter}
        sort={sortFilter}
        q={q || undefined}
      />

      <TicketListBulk
        tickets={tickets}
        canBulkStatus={canBulkStatus}
        canBulkReassign={canBulkReassign}
        departments={reassignOptions?.departments ?? []}
        operators={reassignOptions?.operators ?? []}
        emptyMessage={
          q || statusFilter !== "all" || priorityFilter !== "all"
            ? "با این فیلتر نتیجه‌ای یافت نشد."
            : "هنوز تیکتی ثبت نشده است."
        }
      />
    </div>
  );
}
