"use client";

import { useState, type FormEvent } from "react";
import type { CompanyKind } from "@prisma/client";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import {
  createCompanyAction,
  updateCompanyAction,
} from "@/lib/actions/organizations";
import { COMPANY_KIND_LABELS_FA } from "@/lib/constants/organizations";

type CompanyValues = {
  id?: string;
  name: string;
  nameEn: string | null;
  kind: CompanyKind;
  sortOrder: number;
};

type Props = {
  mode: "create" | "edit";
  initial?: CompanyValues;
};

export function CompanyForm({ mode, initial }: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [nameEn, setNameEn] = useState(initial?.nameEn ?? "");
  const [kind, setKind] = useState<CompanyKind>(
    initial?.kind ?? "CONSULTANT",
  );
  const [sortOrder, setSortOrder] = useState(String(initial?.sortOrder ?? 0));
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(undefined);
    setSuccess(undefined);

    const payload = {
      name,
      nameEn: nameEn.trim() || null,
      kind,
      sortOrder: Number(sortOrder) || 0,
    };

    const result =
      mode === "create"
        ? await createCompanyAction(payload)
        : await updateCompanyAction(initial!.id!, payload);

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
      <FormField id="name" label="نام شرکت">
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={200}
        />
      </FormField>
      <FormField id="nameEn" label="نام انگلیسی">
        <Input
          id="nameEn"
          value={nameEn}
          onChange={(e) => setNameEn(e.target.value)}
          maxLength={200}
        />
      </FormField>
      <FormField id="kind" label="نوع">
        <select
          id="kind"
          className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
          value={kind}
          onChange={(e) => setKind(e.target.value as CompanyKind)}
          required
        >
          {(Object.keys(COMPANY_KIND_LABELS_FA) as CompanyKind[]).map((k) => (
            <option key={k} value={k}>
              {COMPANY_KIND_LABELS_FA[k]}
            </option>
          ))}
        </select>
      </FormField>
      <FormField id="sortOrder" label="ترتیب نمایش">
        <Input
          id="sortOrder"
          inputMode="numeric"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          data-latin-nums="true"
        />
      </FormField>
      <Button type="submit" disabled={loading}>
        {loading ? "در حال ذخیره…" : mode === "create" ? "ایجاد شرکت" : "ذخیره"}
      </Button>
    </form>
  );
}
