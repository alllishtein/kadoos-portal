"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { TicketStatus } from "@prisma/client";

import { bulkTicketActionAction } from "@/lib/actions/tickets";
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
import type { OperatorOption } from "@/components/tickets/reassign-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import {
  TICKET_SOURCE_LABELS_FA,
  TICKET_STATUS_LABELS_FA,
} from "@/lib/constants/tickets";
import type { TicketListItem } from "@/components/tickets/ticket-list";

type TicketListBulkProps = {
  tickets: TicketListItem[];
  emptyMessage?: string;
  canBulkStatus: boolean;
  canBulkReassign: boolean;
  departments: Array<{ id: string; nameFa: string }>;
  operators: OperatorOption[];
};

export function TicketListBulk({
  tickets,
  emptyMessage,
  canBulkStatus,
  canBulkReassign,
  departments,
  operators,
}: TicketListBulkProps) {
  const router = useRouter();
  const showBulk = canBulkStatus || canBulkReassign;
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [status, setStatus] = useState<TicketStatus>("PENDING");
  const [departmentId, setDepartmentId] = useState(departments[0]?.id ?? "");
  const [assignedToId, setAssignedToId] = useState("");
  const [message, setMessage] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const scopedOperators = useMemo(
    () => operators.filter((op) => op.departmentId === departmentId),
    [operators, departmentId],
  );

  const selectedCount = selected.size;
  const allSelected = tickets.length > 0 && selectedCount === tickets.length;

  function toggleAll() {
    if (allSelected) {
      setSelected(new Set());
      return;
    }
    setSelected(new Set(tickets.map((ticket) => ticket.id)));
  }

  function toggleOne(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function runBulk(
    action: "CLOSE" | "SET_STATUS" | "REASSIGN",
    extra?: Record<string, unknown>,
  ) {
    if (selectedCount === 0) return;
    setLoading(true);
    setError(undefined);
    setMessage(undefined);
    try {
      const ticketIds = [...selected];
      const payload =
        action === "CLOSE"
          ? { action, ticketIds }
          : action === "SET_STATUS"
            ? { action, ticketIds, status, ...extra }
            : {
                action,
                ticketIds,
                departmentId: departmentId || undefined,
                assignedToId:
                  assignedToId === "" ? undefined : assignedToId,
              };

      const result = await bulkTicketActionAction(
        payload as Parameters<typeof bulkTicketActionAction>[0],
      );
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setMessage(
        `${result.succeeded} از ${result.total} تیکت به‌روز شد.` +
          (result.failed > 0 ? ` ${result.failed} مورد ناموفق بود.` : ""),
      );
      setSelected(new Set());
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  if (tickets.length === 0) {
    return (
      <Alert tone="info" title="تیکتی نیست">
        {emptyMessage ?? "هنوز تیکتی در صف شما ثبت نشده است."}
      </Alert>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {showBulk && selectedCount > 0 ? (
        <div className="border border-ink/20 bg-paper-dim/50 p-4">
          <p className="text-sm font-medium text-ink">
            {selectedCount} تیکت انتخاب شده
          </p>
          {error ? (
            <Alert tone="error" title="عملیات گروهی ناموفق" className="mt-3">
              {error}
            </Alert>
          ) : null}
          {message ? (
            <Alert tone="info" title="نتیجه" className="mt-3">
              {message}
            </Alert>
          ) : null}
          <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-end">
            {canBulkStatus ? (
              <div className="flex flex-wrap items-end gap-2">
                <FormField id="bulk-status" label="وضعیت">
                  <select
                    id="bulk-status"
                    value={status}
                    onChange={(event) =>
                      setStatus(event.target.value as TicketStatus)
                    }
                    className="h-11 min-w-40 rounded-[var(--radius-sm)] border border-ink/25 bg-paper px-3 text-sm text-ink"
                  >
                    {(["OPEN", "PENDING", "CLOSED"] as TicketStatus[]).map(
                      (value) => (
                        <option key={value} value={value}>
                          {TICKET_STATUS_LABELS_FA[value]}
                        </option>
                      ),
                    )}
                  </select>
                </FormField>
                <Button
                  type="button"
                  variant="secondary"
                  loading={loading}
                  onClick={() => runBulk("SET_STATUS")}
                >
                  اعمال وضعیت
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  loading={loading}
                  onClick={() => runBulk("CLOSE")}
                >
                  بستن
                </Button>
              </div>
            ) : null}
            {canBulkReassign && departments.length > 0 ? (
              <div className="flex flex-wrap items-end gap-2">
                <FormField id="bulk-dept" label="دپارتمان">
                  <select
                    id="bulk-dept"
                    value={departmentId}
                    onChange={(event) => {
                      setDepartmentId(event.target.value);
                      setAssignedToId("");
                    }}
                    className="h-11 min-w-40 rounded-[var(--radius-sm)] border border-ink/25 bg-paper px-3 text-sm text-ink"
                  >
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.nameFa}
                      </option>
                    ))}
                  </select>
                </FormField>
                <FormField id="bulk-assignee" label="مسئول">
                  <select
                    id="bulk-assignee"
                    value={assignedToId}
                    onChange={(event) => setAssignedToId(event.target.value)}
                    className="h-11 min-w-44 rounded-[var(--radius-sm)] border border-ink/25 bg-paper px-3 text-sm text-ink"
                  >
                    <option value="">بدون تغییر مسئول</option>
                    {scopedOperators.map((op) => (
                      <option key={op.userId} value={op.userId}>
                        {displayUserName({ name: op.name, mobile: op.mobile })}
                      </option>
                    ))}
                  </select>
                </FormField>
                <Button
                  type="button"
                  variant="secondary"
                  loading={loading}
                  onClick={() => runBulk("REASSIGN")}
                >
                  ارجاع گروهی
                </Button>
              </div>
            ) : null}
            <Button
              type="button"
              variant="ghost"
              onClick={() => setSelected(new Set())}
            >
              لغو انتخاب
            </Button>
          </div>
        </div>
      ) : null}

      <div className="overflow-x-auto border border-ink/20">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-ink/20 bg-paper-dim/80 text-start">
              {showBulk ? (
                <th className="w-10 px-3 py-2">
                  <input
                    type="checkbox"
                    aria-label="انتخاب همه"
                    checked={allSelected}
                    onChange={toggleAll}
                    className="size-4 accent-blueprint"
                  />
                </th>
              ) : null}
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
                {showBulk ? (
                  <td className="px-3 py-2.5">
                    <input
                      type="checkbox"
                      aria-label={`انتخاب ${ticket.subject}`}
                      checked={selected.has(ticket.id)}
                      onChange={() => toggleOne(ticket.id)}
                      className="size-4 accent-blueprint"
                    />
                  </td>
                ) : null}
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
                    <span
                      className={
                        isTicketOverdue(ticket.dueAt) ? "text-signal" : undefined
                      }
                    >
                      {formatTicketDate(ticket.dueAt)}
                    </span>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-3 py-2.5 text-ink-soft">
                  {ticket.department.nameFa}
                </td>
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
    </div>
  );
}
