"use client";

import { useState, type FormEvent } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import {
  createProjectAction,
  updateProjectAction,
} from "@/lib/actions/organizations";

type CompanyOption = { id: string; name: string; isActive: boolean };

type ProjectValues = {
  id?: string;
  name: string;
  code: string | null;
  caseNumber: string | null;
  zone: string | null;
  companyId: string | null;
};

type Props = {
  mode: "create" | "edit";
  companies: CompanyOption[];
  initial?: ProjectValues;
};

export function ProjectForm({ mode, companies, initial }: Props) {
  const activeCompanies = companies.filter((c) => c.isActive);
  const companyOptions =
    mode === "edit" &&
    initial?.companyId &&
    !activeCompanies.some((c) => c.id === initial.companyId)
      ? [
          ...activeCompanies,
          ...companies.filter((c) => c.id === initial.companyId),
        ]
      : activeCompanies;

  const [name, setName] = useState(initial?.name ?? "");
  const [code, setCode] = useState(initial?.code ?? "");
  const [caseNumber, setCaseNumber] = useState(initial?.caseNumber ?? "");
  const [zone, setZone] = useState(initial?.zone ?? "");
  const [companyId, setCompanyId] = useState(initial?.companyId ?? "");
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
      code: code.trim() || null,
      caseNumber: caseNumber.trim() || null,
      zone: zone.trim() || null,
      companyId: companyId || null,
    };

    const result =
      mode === "create"
        ? await createProjectAction(payload)
        : await updateProjectAction(initial!.id!, payload);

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
      <FormField id="name" label="نام پروژه">
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={200}
        />
      </FormField>
      <FormField id="code" label="کد پروژه">
        <Input
          id="code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          maxLength={200}
          data-latin-nums="true"
        />
      </FormField>
      <FormField id="caseNumber" label="شماره پرونده">
        <Input
          id="caseNumber"
          value={caseNumber}
          onChange={(e) => setCaseNumber(e.target.value)}
          maxLength={200}
          data-latin-nums="true"
        />
      </FormField>
      <FormField id="zone" label="منطقه / زون">
        <Input
          id="zone"
          value={zone}
          onChange={(e) => setZone(e.target.value)}
          maxLength={200}
        />
      </FormField>
      <FormField id="companyId" label="شرکت">
        <select
          id="companyId"
          className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
          value={companyId}
          onChange={(e) => setCompanyId(e.target.value)}
        >
          <option value="">— بدون شرکت —</option>
          {companyOptions.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name}
              {!company.isActive ? " (غیرفعال)" : ""}
            </option>
          ))}
        </select>
      </FormField>
      <Button type="submit" disabled={loading}>
        {loading
          ? "در حال ذخیره…"
          : mode === "create"
            ? "ایجاد پروژه"
            : "ذخیره"}
      </Button>
    </form>
  );
}
