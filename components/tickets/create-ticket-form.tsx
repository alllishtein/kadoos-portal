"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Role, TicketPriority } from "@prisma/client";

import { createTicketAction } from "@/lib/actions/tickets";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DatePickerInput } from "@/components/ui/date-picker";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import {
  DEPARTMENT_LABELS_FA,
  type DepartmentSlug,
} from "@/lib/constants/departments";
import { TICKET_PRIORITY_LABELS_FA } from "@/lib/constants/tickets";

type CreateTicketFormProps = {
  role: Role;
  departments: Array<{ id: string; slug: string; nameFa: string }>;
};

const STAFF_CAN_PICK_DEPT: Role[] = [
  "SUPER_ADMIN",
  "CRM_SUPPORT_AGENT",
  "DEPARTMENT_LEADER",
];

export function CreateTicketForm({ role, departments }: CreateTicketFormProps) {
  const router = useRouter();
  const canPickDept = STAFF_CAN_PICK_DEPT.includes(role);
  const defaultSlug =
    departments.find((d) => d.slug === "general")?.slug ??
    departments[0]?.slug ??
    "general";

  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [departmentSlug, setDepartmentSlug] = useState(defaultSlug);
  const [priority, setPriority] = useState<TicketPriority>("NORMAL");
  const [dueAt, setDueAt] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(undefined);
    setLoading(true);
    try {
      const result = await createTicketAction({
        subject,
        body,
        departmentSlug: canPickDept ? departmentSlug : "general",
        source: "MANUAL",
        priority: canPickDept ? priority : undefined,
        dueAt: canPickDept && dueAt.trim() ? dueAt.trim() : null,
      });
      if (result && result.ok === false) {
        setError(result.message);
      }
      // success redirects via server action
    } catch {
      // redirect throws; refresh as fallback
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex max-w-xl flex-col gap-4">
      {error ? (
        <Alert tone="error" title="ثبت ناموفق">
          {error}
        </Alert>
      ) : null}

      <FormField id="subject" label="موضوع">
        <Input
          id="subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
          minLength={3}
          maxLength={200}
          className="font-sans tracking-normal"
        />
      </FormField>

      <FormField id="body" label="متن درخواست">
        <textarea
          id="body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          required
          rows={6}
          maxLength={10_000}
          className="w-full rounded-[var(--radius-sm)] border border-ink/25 bg-paper px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-line"
        />
      </FormField>

      {canPickDept ? (
        <>
          <FormField id="department" label="دپارتمان" hint="ارجاع خودکار به اپراتور دپارتمان انجام می‌شود.">
            <select
              id="department"
              value={departmentSlug}
              onChange={(e) => setDepartmentSlug(e.target.value)}
              className="h-11 w-full rounded-[var(--radius-sm)] border border-ink/25 bg-paper px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-line"
            >
              {departments.map((dept) => (
                <option key={dept.id} value={dept.slug}>
                  {dept.nameFa ||
                    DEPARTMENT_LABELS_FA[dept.slug as DepartmentSlug] ||
                    dept.slug}
                </option>
              ))}
            </select>
          </FormField>
          <FormField id="priority" label="اولویت">
            <select
              id="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TicketPriority)}
              className="h-11 w-full rounded-[var(--radius-sm)] border border-ink/25 bg-paper px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-line"
            >
              {(Object.keys(TICKET_PRIORITY_LABELS_FA) as TicketPriority[]).map(
                (value) => (
                  <option key={value} value={value}>
                    {TICKET_PRIORITY_LABELS_FA[value]}
                  </option>
                ),
              )}
            </select>
          </FormField>
          <FormField id="dueAt" label="موعد (اختیاری)">
            <DatePickerInput id="dueAt" value={dueAt} onChange={setDueAt} />
          </FormField>
        </>
      ) : null}

      <div className="flex gap-2">
        <Button type="submit" loading={loading}>
          ثبت تیکت
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.push("/tickets")}
          disabled={loading}
        >
          انصراف
        </Button>
      </div>
    </form>
  );
}
