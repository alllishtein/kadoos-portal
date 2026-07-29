"use client";

import { useState, type FormEvent } from "react";
import type { Role } from "@prisma/client";

import { createEmployeeAction } from "@/lib/actions/payroll";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DatePickerInput } from "@/components/ui/date-picker";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { ROLE_LABELS_FA } from "@/lib/constants/roles";

type EligibleUser = {
  id: string;
  name: string | null;
  mobile: string;
  role: Role;
};

type Department = { id: string; nameFa: string };

type Props = {
  eligibleUsers: EligibleUser[];
  departments: Department[];
};

export function EmployeeForm({ eligibleUsers, departments }: Props) {
  const [userId, setUserId] = useState(eligibleUsers[0]?.id ?? "");
  const [employeeNumber, setEmployeeNumber] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [hireDate, setHireDate] = useState("");
  const [bankAccountMasked, setBankAccountMasked] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(undefined);
    const result = await createEmployeeAction({
      userId,
      employeeNumber,
      departmentId: departmentId || null,
      hireDate: hireDate ? new Date(hireDate).toISOString() : null,
      bankAccountMasked: bankAccountMasked || null,
      notes: notes || null,
      isPayrollActive: true,
    });
    if (result && !result.ok) {
      setError(result.message);
      setLoading(false);
    }
  }

  if (eligibleUsers.length === 0) {
    return (
      <Alert tone="info">
        کاربر واجد شرایطی بدون پروفایل حقوق وجود ندارد.
      </Alert>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex max-w-xl flex-col gap-4">
      {error ? <Alert tone="error">{error}</Alert> : null}
      <FormField id="userId" label="کاربر">
        <select
          id="userId"
          className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          required
        >
          {eligibleUsers.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name ?? u.mobile} — {ROLE_LABELS_FA[u.role]}
            </option>
          ))}
        </select>
      </FormField>
      <FormField id="employeeNumber" label="شماره پرسنلی">
        <Input
          id="employeeNumber"
          value={employeeNumber}
          onChange={(e) => setEmployeeNumber(e.target.value)}
          required
          maxLength={50}
        />
      </FormField>
      <FormField id="departmentId" label="دپارتمان">
        <select
          id="departmentId"
          className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
          value={departmentId}
          onChange={(e) => setDepartmentId(e.target.value)}
        >
          <option value="">—</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.nameFa}
            </option>
          ))}
        </select>
      </FormField>
      <FormField id="hireDate" label="تاریخ استخدام">
        <DatePickerInput
          id="hireDate"
          value={hireDate}
          onChange={setHireDate}
        />
      </FormField>
      <FormField id="bankAccountMasked" label="شماره حساب (ماسک)">
        <Input
          id="bankAccountMasked"
          value={bankAccountMasked}
          onChange={(e) => setBankAccountMasked(e.target.value)}
          placeholder="****1234"
          maxLength={64}
        />
      </FormField>
      <FormField id="notes" label="یادداشت">
        <textarea
          id="notes"
          className="min-h-20 w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          maxLength={2000}
        />
      </FormField>
      <Button type="submit" loading={loading}>
        ایجاد پروفایل
      </Button>
    </form>
  );
}
