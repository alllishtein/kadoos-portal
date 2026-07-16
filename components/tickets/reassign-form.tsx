"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";

import { reassignTicketAction } from "@/lib/actions/tickets";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { displayUserName } from "@/components/tickets/ticket-utils";

export type OperatorOption = {
  userId: string;
  departmentId: string;
  name?: string | null;
  mobile: string;
};

type ReassignFormProps = {
  ticketId: string;
  currentDepartmentId: string;
  currentAssignedToId: string | null;
  departments: Array<{ id: string; nameFa: string }>;
  operators: OperatorOption[];
};

export function ReassignForm({
  ticketId,
  currentDepartmentId,
  currentAssignedToId,
  departments,
  operators,
}: ReassignFormProps) {
  const router = useRouter();
  const [departmentId, setDepartmentId] = useState(currentDepartmentId);
  const [assignedToId, setAssignedToId] = useState(currentAssignedToId ?? "");
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const scopedOperators = useMemo(
    () => operators.filter((op: OperatorOption) => op.departmentId === departmentId),
    [operators, departmentId],
  );

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(undefined);
    setLoading(true);
    try {
      const result = await reassignTicketAction(ticketId, {
        departmentId:
          departmentId !== currentDepartmentId ? departmentId : undefined,
        assignedToId: assignedToId === "" ? null : assignedToId,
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
        <Alert tone="error" title="ارجاع ناموفق">
          {error}
        </Alert>
      ) : null}

      <FormField id="reassign-dept" label="دپارتمان">
        <select
          id="reassign-dept"
          value={departmentId}
          onChange={(e) => {
            setDepartmentId(e.target.value);
            setAssignedToId("");
          }}
          className="h-11 w-full rounded-[var(--radius-sm)] border border-ink/25 bg-paper px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-line"
        >
          {departments.map((dept) => (
            <option key={dept.id} value={dept.id}>
              {dept.nameFa}
            </option>
          ))}
        </select>
      </FormField>

      <FormField
        id="reassign-user"
        label="مسئول"
        hint="فقط اپراتورهای دپارتمان هدف قابل انتخاب‌اند."
      >
        <select
          id="reassign-user"
          value={assignedToId}
          onChange={(e) => setAssignedToId(e.target.value)}
          className="h-11 w-full rounded-[var(--radius-sm)] border border-ink/25 bg-paper px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-line"
        >
          <option value="">بدون ارجاع</option>
          {scopedOperators.map((op) => (
            <option key={op.userId} value={op.userId}>
              {displayUserName({ name: op.name, mobile: op.mobile })}
            </option>
          ))}
        </select>
      </FormField>

      <Button type="submit" loading={loading} variant="secondary" className="self-start">
        ذخیره ارجاع
      </Button>
    </form>
  );
}
