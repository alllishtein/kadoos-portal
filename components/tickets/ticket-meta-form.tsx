"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { TicketPriority } from "@prisma/client";

import { updateTicketMetaAction } from "@/lib/actions/tickets";
import { TICKET_PRIORITY_LABELS_FA } from "@/lib/constants/tickets";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DatePickerInput } from "@/components/ui/date-picker";
import { FormField } from "@/components/ui/form-field";

type Props = {
  ticketId: string;
  priority: TicketPriority;
  dueAt: string | null;
};

const PRIORITIES = Object.keys(
  TICKET_PRIORITY_LABELS_FA,
) as TicketPriority[];

export function TicketMetaForm({ ticketId, priority, dueAt }: Props) {
  const router = useRouter();
  const [nextPriority, setNextPriority] = useState(priority);
  const [nextDueAt, setNextDueAt] = useState(dueAt ?? "");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(undefined);
    setLoading(true);
    const result = await updateTicketMetaAction(ticketId, {
      priority: nextPriority,
      dueAt: nextDueAt.trim() ? nextDueAt.trim() : null,
    });
    if (result && !result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }
    router.refresh();
    setLoading(false);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      {error ? <Alert tone="error">{error}</Alert> : null}
      <FormField id="priority" label="اولویت">
        <select
          id="priority"
          value={nextPriority}
          onChange={(e) => setNextPriority(e.target.value as TicketPriority)}
          className="h-9 w-full border border-ink/25 bg-paper px-2 text-sm"
        >
          {PRIORITIES.map((value) => (
            <option key={value} value={value}>
              {TICKET_PRIORITY_LABELS_FA[value]}
            </option>
          ))}
        </select>
      </FormField>
      <FormField id="dueAt" label="موعد">
        <DatePickerInput
          id="dueAt"
          name="dueAt"
          value={nextDueAt}
          onChange={setNextDueAt}
          size="sm"
        />
      </FormField>
      <Button type="submit" loading={loading} size="sm">
        ذخیره اولویت / موعد
      </Button>
    </form>
  );
}
