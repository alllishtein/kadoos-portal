import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ReassignForm } from "@/components/tickets/reassign-form";
import { ReplyForm } from "@/components/tickets/reply-form";
import { StatusForm } from "@/components/tickets/status-form";
import { TicketMetaForm } from "@/components/tickets/ticket-meta-form";
import {
  isTicketOverdue,
  TicketPriorityBadge,
  TicketSlaBadge,
  TICKET_DUE_AT_SOURCE_LABELS_FA,
} from "@/components/tickets/ticket-priority-badge";
import { TicketReplies } from "@/components/tickets/ticket-replies";
import { TicketStatusBadge } from "@/components/tickets/ticket-status-badge";
import { TicketTimeline } from "@/components/tickets/ticket-timeline";
import {
  displayUserName,
  formatTicketDate,
} from "@/components/tickets/ticket-utils";
import { Alert } from "@/components/ui/alert";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import {
  TICKET_SOURCE_LABELS_FA,
} from "@/lib/constants/tickets";
import { prisma } from "@/lib/db/prisma";
import {
  canMutateTicketStatus,
  canReassignTicket,
} from "@/lib/services/crm/visibility";
import {
  TicketServiceError,
  getTicket,
} from "@/lib/services/tickets/tickets";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  return { title: `تیکت ${id.slice(0, 8)}` };
}

export default async function TicketDetailPage({ params }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  const { id } = await params;

  let ticket;
  try {
    ticket = await getTicket(actor, id);
  } catch (error) {
    if (error instanceof TicketServiceError) {
      if (error.code === "NOT_FOUND" || error.code === "FORBIDDEN") {
        notFound();
      }
    }
    throw error;
  }

  const showStatus = await canMutateTicketStatus(actor);
  const showReassign = await canReassignTicket(actor);

  const departments = showReassign
    ? await prisma.department.findMany({
        orderBy: { slug: "asc" },
        select: { id: true, nameFa: true },
      })
    : [];

  const operators = showReassign
    ? (
        await prisma.departmentOperator.findMany({
          where: { user: { isActive: true } },
          include: {
            user: { select: { id: true, name: true, mobile: true } },
          },
          orderBy: { userId: "asc" },
        })
      ).map((row) => ({
        userId: row.userId,
        departmentId: row.departmentId,
        name: row.user.name,
        mobile: row.user.mobile,
      }))
    : [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Link
          href="/tickets"
          className="text-sm text-ink-soft underline-offset-2 hover:text-ink hover:underline"
        >
          ← بازگشت به فهرست
        </Link>
        <SectionHeader
          eyebrow="TICKET DETAIL"
          title={ticket.subject}
          dwgNo="TKT-03"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <TicketStatusBadge status={ticket.status} />
        <TicketPriorityBadge priority={ticket.priority} />
        <TicketSlaBadge
          dueAt={ticket.dueAt}
          createdAt={ticket.createdAt}
          status={ticket.status}
        />
        {ticket.dueAt ? (
          <span
            className={`text-xs ${isTicketOverdue(ticket.dueAt) ? "text-signal" : "text-ink-soft"}`}
            data-latin-nums="true"
            title={
              ticket.dueAtSource
                ? TICKET_DUE_AT_SOURCE_LABELS_FA[ticket.dueAtSource]
                : undefined
            }
          >
            موعد: {formatTicketDate(ticket.dueAt)}
            {ticket.dueAtSource ? (
              <span className="ms-1 font-mono text-[10px] text-ink-soft">
                ({TICKET_DUE_AT_SOURCE_LABELS_FA[ticket.dueAtSource]})
              </span>
            ) : null}
          </span>
        ) : null}
        {ticket.slaBreachedAt ? (
          <span
            className="text-xs text-signal"
            data-latin-nums="true"
            title="زمان ثبت نقض SLA"
          >
            نقض از: {formatTicketDate(ticket.slaBreachedAt)}
          </span>
        ) : null}
        <span className="text-xs text-ink-soft">
          {TICKET_SOURCE_LABELS_FA[ticket.source]}
        </span>
        <span className="text-xs text-ink-soft">·</span>
        <span className="text-xs text-ink-soft">{ticket.department.nameFa}</span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="flex flex-col gap-6">
          <section className="border border-ink/20 p-4">
          <p className="font-mono text-[10px] tracking-wider text-ink-soft" data-latin-nums="true">
            {"// BODY"}
          </p>
            <p className="mt-3 whitespace-pre-wrap text-sm text-ink">{ticket.body}</p>
            <dl className="mt-4 grid grid-cols-1 gap-2 border-t border-ink/10 pt-3 text-xs text-ink-soft sm:grid-cols-2">
              <div>
                <dt>ایجادکننده</dt>
                <dd className="mt-0.5 text-ink">{displayUserName(ticket.createdBy)}</dd>
              </div>
              <div>
                <dt>ارجاع‌شده به</dt>
                <dd className="mt-0.5 text-ink">{displayUserName(ticket.assignedTo)}</dd>
              </div>
              <div>
                <dt>تاریخ ایجاد</dt>
                <dd className="mt-0.5 font-mono text-ink" data-latin-nums="true">
                  {formatTicketDate(ticket.createdAt)}
                </dd>
              </div>
              <div>
                <dt>آخرین به‌روزرسانی</dt>
                <dd className="mt-0.5 font-mono text-ink" data-latin-nums="true">
                  {formatTicketDate(ticket.updatedAt)}
                </dd>
              </div>
            </dl>
            {ticket.cooperationSubmission ? (
              <Alert tone="info" title="منبع جذب نیرو" className="mt-4">
                مرتبط با فرم{" "}
                {ticket.cooperationSubmission.fullName} (
                {ticket.cooperationSubmission.mobile})
              </Alert>
            ) : null}
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="font-mono text-xs tracking-widest text-line" data-latin-nums="true">
              {"// REPLIES"}
            </h2>
            <TicketReplies replies={ticket.replies} />
            <ReplyForm ticketId={ticket.id} />
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="font-mono text-xs tracking-widest text-line" data-latin-nums="true">
              {"// TIMELINE"}
            </h2>
            <TicketTimeline events={ticket.events} />
          </section>
        </div>

        <aside className="flex flex-col gap-4">
          {showStatus ? (
            <div className="border border-ink/20 p-4">
              <h2 className="mb-3 font-mono text-[10px] tracking-wider text-ink-soft" data-latin-nums="true">
                {"// STATUS"}
              </h2>
              <StatusForm ticketId={ticket.id} currentStatus={ticket.status} />
            </div>
          ) : null}

          {showReassign ? (
            <div className="border border-ink/20 p-4">
              <h2 className="mb-3 font-mono text-[10px] tracking-wider text-ink-soft" data-latin-nums="true">
                {"// META"}
              </h2>
              <TicketMetaForm
                ticketId={ticket.id}
                priority={ticket.priority}
                dueAt={ticket.dueAt ? ticket.dueAt.toISOString().slice(0, 10) : null}
              />
            </div>
          ) : null}

          {showReassign ? (
            <div className="border border-ink/20 p-4">
              <h2 className="mb-3 font-mono text-[10px] tracking-wider text-ink-soft" data-latin-nums="true">
                {"// REASSIGN"}
              </h2>
              <ReassignForm
                ticketId={ticket.id}
                currentDepartmentId={ticket.departmentId}
                currentAssignedToId={ticket.assignedToId}
                departments={departments}
                operators={operators}
              />
            </div>
          ) : null}

          {!showStatus && !showReassign ? (
            <Alert tone="info" title="مشاهده">
              شما می‌توانید پاسخ دهید؛ تغییر وضعیت و ارجاع برای نقش شما فعال نیست.
            </Alert>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
