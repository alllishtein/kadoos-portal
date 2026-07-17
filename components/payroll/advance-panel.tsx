"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import {
  createAdvanceAction,
  updateAdvanceAction,
} from "@/lib/actions/payroll";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { ADVANCE_STATUS_LABELS_FA } from "@/lib/constants/payroll";

type EmployeeOption = {
  id: string;
  employeeNumber: string;
  user: { name: string | null; mobile: string };
};

type AdvanceRow = {
  id: string;
  amount: unknown;
  balance: unknown;
  status: keyof typeof ADVANCE_STATUS_LABELS_FA;
  employee: EmployeeOption;
};

type Props = {
  employees: EmployeeOption[];
  advances: AdvanceRow[];
  canManage: boolean;
};

function money(v: unknown) {
  return Number(v).toLocaleString("fa-IR");
}

export function AdvancePanel({ employees, advances, canManage }: Props) {
  const router = useRouter();
  const [employeeId, setEmployeeId] = useState(employees[0]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    if (!canManage) return;
    setLoading(true);
    setError(undefined);
    const result = await createAdvanceAction({
      employeeId,
      amount: Number(amount),
      notes: notes || null,
    });
    setLoading(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setAmount("");
    setNotes("");
    router.refresh();
  }

  async function setStatus(
    id: string,
    status: "DISBURSED" | "VOIDED" | "SETTLED",
  ) {
    const result = await updateAdvanceAction(id, { status });
    if (!result.ok) setError(result.message);
    else router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      {error ? <Alert tone="error">{error}</Alert> : null}
      {canManage && employees.length > 0 ? (
        <form
          onSubmit={onCreate}
          className="grid max-w-xl gap-3 border border-ink/15 p-4"
        >
          <p className="text-sm font-bold">مساعده جدید</p>
          <FormField id="advEmployee" label="کارمند">
            <select
              id="advEmployee"
              className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              required
            >
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.employeeNumber} — {e.user.name ?? e.user.mobile}
                </option>
              ))}
            </select>
          </FormField>
          <FormField id="advAmount" label="مبلغ (ریال)">
            <Input
              id="advAmount"
              type="number"
              min={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </FormField>
          <FormField id="advNotes" label="یادداشت">
            <Input
              id="advNotes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </FormField>
          <Button type="submit" loading={loading}>
            ثبت مساعده
          </Button>
        </form>
      ) : null}

      <div className="overflow-x-auto border border-ink/15">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="border-b border-ink/15 bg-paper-dim">
            <tr>
              <th className="px-3 py-2 text-start font-medium">کارمند</th>
              <th className="px-3 py-2 text-start font-medium">مبلغ</th>
              <th className="px-3 py-2 text-start font-medium">مانده</th>
              <th className="px-3 py-2 text-start font-medium">وضعیت</th>
              {canManage ? (
                <th className="px-3 py-2 text-start font-medium">عملیات</th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {advances.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-ink-soft">
                  مساعده‌ای ثبت نشده است.
                </td>
              </tr>
            ) : (
              advances.map((a) => (
                <tr key={a.id} className="border-b border-ink/10">
                  <td className="px-3 py-2">
                    {a.employee.employeeNumber} —{" "}
                    {a.employee.user.name ?? a.employee.user.mobile}
                  </td>
                  <td className="px-3 py-2 font-mono" data-latin-nums="true">
                    {money(a.amount)}
                  </td>
                  <td className="px-3 py-2 font-mono" data-latin-nums="true">
                    {money(a.balance)}
                  </td>
                  <td className="px-3 py-2">
                    {ADVANCE_STATUS_LABELS_FA[a.status]}
                  </td>
                  {canManage ? (
                    <td className="flex flex-wrap gap-1 px-3 py-2">
                      {a.status === "PENDING" ? (
                        <>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setStatus(a.id, "DISBURSED")}
                          >
                            پرداخت
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setStatus(a.id, "VOIDED")}
                          >
                            ابطال
                          </Button>
                        </>
                      ) : null}
                      {a.status === "DISBURSED" ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setStatus(a.id, "SETTLED")}
                        >
                          تسویه
                        </Button>
                      ) : null}
                    </td>
                  ) : null}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
