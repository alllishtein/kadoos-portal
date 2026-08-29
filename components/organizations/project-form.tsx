"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { PendingLocalMediaPicker } from "@/components/media/private-media-gallery";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DatePickerInput } from "@/components/ui/date-picker";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import {
  createProjectReturningIdAction,
  updateProjectAction,
  uploadProjectFileAction,
} from "@/lib/actions/organizations";

type CompanyOption = { id: string; name: string; isActive: boolean };

type ProjectValues = {
  id?: string;
  name: string;
  code: string | null;
  caseNumber: string | null;
  zone: string | null;
  referrerName?: string | null;
  approvedAreaM2?: number | string | null;
  executedAreaM2?: number | string | null;
  referredAt?: string | Date | null;
  ownerApplicantName?: string | null;
  companyId: string | null;
};

type Props = {
  mode: "create" | "edit";
  companies: CompanyOption[];
  initial?: ProjectValues;
};

function areaToInput(value: number | string | null | undefined): string {
  if (value == null || value === "") return "";
  return String(value);
}

function referredAtToDay(value: string | Date | null | undefined): string {
  if (value == null || value === "") return "";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) {
    return typeof value === "string" ? value.slice(0, 10) : "";
  }
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function ProjectForm({ mode, companies, initial }: Props) {
  const router = useRouter();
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
  const [referrerName, setReferrerName] = useState(
    initial?.referrerName ?? "",
  );
  const [approvedAreaM2, setApprovedAreaM2] = useState(
    areaToInput(initial?.approvedAreaM2),
  );
  const [executedAreaM2, setExecutedAreaM2] = useState(
    areaToInput(initial?.executedAreaM2),
  );
  const [referredAt, setReferredAt] = useState(
    referredAtToDay(initial?.referredAt),
  );
  const [ownerApplicantName, setOwnerApplicantName] = useState(
    initial?.ownerApplicantName ?? "",
  );
  const [companyId, setCompanyId] = useState(initial?.companyId ?? "");
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(undefined);
    setSuccess(undefined);

    const referredIso =
      referredAt.trim() === ""
        ? null
        : new Date(`${referredAt}T12:00:00`).toISOString();

    const payload = {
      name,
      code: code.trim() || null,
      caseNumber: caseNumber.trim() || null,
      zone: zone.trim() || null,
      referrerName: referrerName.trim() || null,
      approvedAreaM2: approvedAreaM2.trim() || null,
      executedAreaM2: executedAreaM2.trim() || null,
      referredAt: referredIso,
      ownerApplicantName: ownerApplicantName.trim() || null,
      companyId: companyId || null,
    };

    if (mode === "create") {
      const created = await createProjectReturningIdAction(payload);
      if (!created.ok) {
        setError(created.message);
        setLoading(false);
        return;
      }
      const projectId = created.data.id;
      for (const file of pendingFiles) {
        const form = new FormData();
        form.set("file", file);
        const uploaded = await uploadProjectFileAction(projectId, form);
        if (!uploaded.ok) {
          setError(
            uploaded.message ??
              "پروژه ساخته شد ولی بارگذاری رسانه ناقص ماند — از صفحه جزئیات ادامه دهید.",
          );
          setLoading(false);
          router.push(`/admin/organizations/projects/${projectId}`);
          return;
        }
      }
      router.push(`/admin/organizations/projects/${projectId}`);
      router.refresh();
      return;
    }

    const result = await updateProjectAction(initial!.id!, payload);
    if (result && !result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }

    setSuccess("ذخیره شد.");
    setLoading(false);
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
      <FormField id="code" label="کد رهگیری">
        <Input
          id="code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          maxLength={200}
          data-latin-nums="true"
        />
      </FormField>
      <FormField id="caseNumber" label="شماره پرونده شهرسازی">
        <Input
          id="caseNumber"
          value={caseNumber}
          onChange={(e) => setCaseNumber(e.target.value)}
          maxLength={200}
          data-latin-nums="true"
        />
      </FormField>
      <FormField id="referrerName" label="معرف">
        <Input
          id="referrerName"
          value={referrerName}
          onChange={(e) => setReferrerName(e.target.value)}
          maxLength={200}
        />
      </FormField>
      <FormField id="ownerApplicantName" label="نام مالک/متقاضی">
        <Input
          id="ownerApplicantName"
          value={ownerApplicantName}
          onChange={(e) => setOwnerApplicantName(e.target.value)}
          maxLength={200}
        />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="approvedAreaM2" label="متراژ مصوب">
          <Input
            id="approvedAreaM2"
            value={approvedAreaM2}
            onChange={(e) => setApprovedAreaM2(e.target.value)}
            inputMode="decimal"
            data-latin-nums="true"
          />
        </FormField>
        <FormField id="executedAreaM2" label="متراژ اجرایی">
          <Input
            id="executedAreaM2"
            value={executedAreaM2}
            onChange={(e) => setExecutedAreaM2(e.target.value)}
            inputMode="decimal"
            data-latin-nums="true"
          />
        </FormField>
      </div>
      <FormField id="referredAt" label="تاریخ ارجاع">
        <DatePickerInput
          id="referredAt"
          value={referredAt}
          onChange={setReferredAt}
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

      {mode === "create" ? (
        <div className="border border-ink/15 p-3">
          <h3 className="mb-2 font-mono text-[10px] text-ink-soft">
            {"// MEDIA"}
          </h3>
          <PendingLocalMediaPicker
            files={pendingFiles}
            onChange={setPendingFiles}
            disabled={loading}
          />
        </div>
      ) : null}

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
