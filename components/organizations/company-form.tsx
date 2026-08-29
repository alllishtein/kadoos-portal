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
import {
  COMPANY_KIND_LABELS_FA,
  COMPANY_KIND_OPTIONS,
} from "@/lib/constants/organizations";

type CompanyValues = {
  id?: string;
  name: string;
  nameEn: string | null;
  kind: CompanyKind;
  kinds?: CompanyKind[];
  sortOrder: number;
};

type Props = {
  mode: "create" | "edit";
  initial?: CompanyValues;
};

export function CompanyForm({ mode, initial }: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [nameEn, setNameEn] = useState(initial?.nameEn ?? "");
  const [kinds, setKinds] = useState<CompanyKind[]>(
    initial?.kinds?.length
      ? initial.kinds
      : initial?.kind
        ? [initial.kind]
        : ["CONSULTANT"],
  );
  const [sortOrder, setSortOrder] = useState(String(initial?.sortOrder ?? 0));
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  const [loading, setLoading] = useState(false);

  function toggleKind(kind: CompanyKind) {
    setKinds((prev) =>
      prev.includes(kind)
        ? prev.filter((k) => k !== kind)
        : [...prev, kind],
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(undefined);
    setSuccess(undefined);

    if (kinds.length === 0) {
      setError("حداقل یک نوع شرکت را انتخاب کنید.");
      setLoading(false);
      return;
    }

    const payload = {
      name,
      nameEn: nameEn.trim() || null,
      kinds,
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
      <FormField id="kinds" label="نوع شرکت (چند مورد)">
        <div className="flex flex-col gap-2 border border-ink/20 p-3">
          {COMPANY_KIND_OPTIONS.map((k) => (
            <label key={k} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={kinds.includes(k)}
                onChange={() => toggleKind(k)}
              />
              {COMPANY_KIND_LABELS_FA[k]}
            </label>
          ))}
        </div>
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
