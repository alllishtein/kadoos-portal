"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { TicketStatus } from "@prisma/client";

import { updateTicketStatusAction } from "@/lib/actions/tickets";
import { ALLOWED_STATUS_TRANSITIONS } from "@/components/tickets/ticket-utils";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { TICKET_STATUS_LABELS_FA } from "@/lib/constants/tickets";

type StatusFormProps = {
  ticketId: string;
  currentStatus: TicketStatus;
};

export function StatusForm({ ticketId, currentStatus }: StatusFormProps) {
  const router = useRouter();
  const options = ALLOWED_STATUS_TRANSITIONS[currentStatus];
  const [status, setStatus] = useState<TicketStatus | "">(options[0] ?? "");
  const [markResolved, setMarkResolved] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  if (options.length === 0) {
    return (
      <p className="text-sm text-ink-soft">تغییر وضعیت برای این تیکت ممکن نیست.</p>
    );
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!status) return;
    setError(undefined);
    setLoading(true);
    try {
      const result = await updateTicketStatusAction(ticketId, {
        status,
        markResolvedEvent: status === "PENDING" ? markResolved : undefined,
      });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      {error ? (
        <Alert tone="error" title="تغییر وضعیت ناموفق">
          {error}
        </Alert>
      ) : null}
      <FormField
        id="status"
        label="وضعیت جدید"
        hint={`وضعیت فعلی: ${TICKET_STATUS_LABELS_FA[currentStatus]}`}
      >
        <select
          id="status"
          value={status}
          onChange={(e) => setStatus(e.target.value as TicketStatus)}
          className="h-11 w-full rounded-[var(--radius-sm)] border border-ink/25 bg-paper px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-line"
        >
          {options.map((value) => (
            <option key={value} value={value}>
              {TICKET_STATUS_LABELS_FA[value]}
            </option>
          ))}
        </select>
      </FormField>

      {status === "PENDING" ? (
        <label className="flex items-center gap-2 text-sm text-ink-soft">
          <input
            type="checkbox"
            checked={markResolved}
            onChange={(e) => setMarkResolved(e.target.checked)}
            className="size-4 accent-blueprint"
          />
          ثبت رویداد «حل‌شده» در تایم‌لاین
        </label>
      ) : null}

      <Button type="submit" loading={loading} variant="secondary" className="self-start">
        اعمال وضعیت
      </Button>
    </form>
  );
}
