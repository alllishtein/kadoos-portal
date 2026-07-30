"use client";

import { useState, type FormEvent } from "react";
import type { Role } from "@prisma/client";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import {
  createDepartmentAction,
  updateDepartmentAction,
} from "@/lib/actions/organizations";
import { ROLE_LABELS_FA } from "@/lib/constants/roles";

type ManagerOption = {
  id: string;
  name: string | null;
  mobile: string;
  role: Role;
};

type DepartmentValues = {
  id?: string;
  nameFa: string;
  slug: string;
  managerId: string | null;
  defaultSlaHours: number | null;
};

type Props = {
  mode: "create" | "edit";
  initial?: DepartmentValues;
  managers: ManagerOption[];
};

function parseSlaHoursInput(raw: string): number | null | undefined {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  const n = Number(trimmed);
  if (!Number.isInteger(n) || n < 1 || n > 8760) return undefined;
  return n;
}

export function DepartmentForm({ mode, initial, managers }: Props) {
  const [nameFa, setNameFa] = useState(initial?.nameFa ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [managerId, setManagerId] = useState(initial?.managerId ?? "");
  const [defaultSlaHours, setDefaultSlaHours] = useState(
    initial?.defaultSlaHours != null ? String(initial.defaultSlaHours) : "",
  );
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(undefined);
    setSuccess(undefined);

    const slaHours = parseSlaHoursInput(defaultSlaHours);
    if (slaHours === undefined) {
      setError("ساعات SLA باید عدد صحیح بین ۱ تا ۸۷۶۰ باشد، یا خالی.");
      setLoading(false);
      return;
    }

    const result =
      mode === "create"
        ? await createDepartmentAction({
            nameFa,
            slug,
            managerId: managerId || null,
            defaultSlaHours: slaHours,
          })
        : await updateDepartmentAction(initial!.id!, {
            nameFa,
            managerId: managerId || null,
            defaultSlaHours: slaHours,
          });

    if (result && !result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }

    if (mode === "edit") {
      setSuccess("ذخیره شد.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex max-w-xl flex-col gap-4">
      {error ? <Alert tone="error">{error}</Alert> : null}
      {success ? <Alert tone="info">{success}</Alert> : null}

      <FormField id="nameFa" label="نام دپارتمان">
        <Input
          id="nameFa"
          value={nameFa}
          onChange={(e) => setNameFa(e.target.value)}
          required
          maxLength={120}
        />
      </FormField>

      <FormField
        id="slug"
        label="شناسه لاتین"
        hint={
          mode === "edit"
            ? "شناسه پس از ایجاد قابل تغییر نیست."
            : "فقط حروف کوچک لاتین، عدد، خط تیره — مثلاً finance"
        }
      >
        <Input
          id="slug"
          value={slug}
          onChange={(e) => setSlug(e.target.value.toLowerCase())}
          required
          disabled={mode === "edit"}
          maxLength={63}
          pattern="[a-z][a-z0-9_-]{1,62}"
          data-latin-nums="true"
          className="font-mono"
        />
      </FormField>

      <FormField
        id="managerId"
        label="مدیر دپارتمان"
        hint="مدیر به‌صورت خودکار به اپراتورهای دپارتمان هم اضافه می‌شود."
      >
        <select
          id="managerId"
          className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
          value={managerId}
          onChange={(e) => setManagerId(e.target.value)}
        >
          <option value="">— بدون مدیر —</option>
          {managers.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name ?? user.mobile} — {ROLE_LABELS_FA[user.role]}
            </option>
          ))}
        </select>
      </FormField>

      <FormField
        id="defaultSlaHours"
        label="ساعات پایه SLA"
        hint="خالی = بدون موعد خودکار. اولویت تیکت این عدد را ضرب می‌کند (فوری ۰٫۲۵× … کم ۱٫۵×)."
      >
        <Input
          id="defaultSlaHours"
          type="number"
          inputMode="numeric"
          min={1}
          max={8760}
          step={1}
          value={defaultSlaHours}
          onChange={(e) => setDefaultSlaHours(e.target.value)}
          placeholder="مثلاً 168"
          data-latin-nums="true"
          className="font-mono"
        />
      </FormField>

      <Button type="submit" disabled={loading}>
        {loading
          ? "در حال ذخیره…"
          : mode === "create"
            ? "ایجاد دپارتمان"
            : "ذخیره"}
      </Button>
    </form>
  );
}
