import type { Metadata } from "next";
import Link from "next/link";
import type { TicketStatus } from "@prisma/client";

import { TicketList } from "@/components/tickets/ticket-list";
import { TicketListFilters } from "@/components/tickets/ticket-list-filters";
import { Alert } from "@/components/ui/alert";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import {
  canCreateTicket,
  ticketWhereForRole,
} from "@/lib/services/crm/visibility";
import { listTickets } from "@/lib/services/tickets/tickets";

export const metadata: Metadata = {
  title: "تیکت‌ها",
};

const STATUS_VALUES: TicketStatus[] = ["OPEN", "PENDING", "CLOSED"];

type PageProps = {
  searchParams: Promise<{ status?: string; q?: string }>;
};

export default async function TicketsPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role };
  const params = await searchParams;

  const statusFilter =
    params.status && STATUS_VALUES.includes(params.status as TicketStatus)
      ? (params.status as TicketStatus)
      : "all";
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

  const tickets = await listTickets(actor, { take: 50 });
  const filtered = tickets.filter((ticket) => {
    if (statusFilter !== "all" && ticket.status !== statusFilter) return false;
    if (q && !ticket.subject.toLowerCase().includes(q.toLowerCase())) {
      return false;
    }
    return true;
  });

  const canCreate = canCreateTicket(actor);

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

      <TicketListFilters current={statusFilter} q={q || undefined} />

      <TicketList
        tickets={filtered}
        emptyMessage={
          q || statusFilter !== "all"
            ? "با این فیلتر نتیجه‌ای یافت نشد."
            : "هنوز تیکتی ثبت نشده است."
        }
      />
    </div>
  );
}
