"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CompanyKind } from "@prisma/client";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import {
  deactivateCompanyAction,
  deleteCompanyAction,
  reactivateCompanyAction,
} from "@/lib/actions/organizations";
import { COMPANY_KIND_LABELS_FA } from "@/lib/constants/organizations";

type Props = {
  company: {
    id: string;
    name: string;
    nameEn: string | null;
    kind: CompanyKind;
    kinds?: CompanyKind[];
    sortOrder: number;
    isActive: boolean;
    _count: { projects: number };
  };
};

type ConfirmKind = "deactivate" | "reactivate" | "delete" | null;

export function CompanyHeader({ company }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [confirmKind, setConfirmKind] = useState<ConfirmKind>(null);

  async function onReactivate() {
    setLoading(true);
    setError(undefined);
    const result = await reactivateCompanyAction(company.id);
    if (result && !result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }
    setConfirmKind(null);
    router.refresh();
    setLoading(false);
  }

  async function onDeactivate() {
    setLoading(true);
    setError(undefined);
    const result = await deactivateCompanyAction(company.id);
    if (result && !result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }
    setConfirmKind(null);
    router.refresh();
    setLoading(false);
  }

  async function onDelete() {
    setLoading(true);
    setError(undefined);
    const result = await deleteCompanyAction(company.id);
    if (result && !result.ok) {
      setError(result.message);
      setLoading(false);
      setConfirmKind(null);
      return;
    }
    // Successful delete redirects to list.
  }

  return (
    <div className="flex flex-col gap-3 border border-ink/20 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] tracking-wider text-line">
            COMPANY
          </p>
          <h2 className="mt-1 text-lg font-bold">{company.name}</h2>
          {company.nameEn ? (
            <p className="font-mono text-xs text-ink-soft">{company.nameEn}</p>
          ) : null}
        </div>
        <Badge>{company.isActive ? "فعال" : "غیرفعال"}</Badge>
      </div>
      <dl className="grid gap-2 text-sm md:grid-cols-3">
        <div>
          <dt className="text-ink-soft">نوع</dt>
          <dd>
            {(company.kinds?.length ? company.kinds : [company.kind])
              .map((k) => COMPANY_KIND_LABELS_FA[k])
              .join(" · ")}
          </dd>
        </div>
        <div>
          <dt className="text-ink-soft">تعداد پروژه</dt>
          <dd className="font-mono" data-latin-nums="true">
            {company._count.projects}
          </dd>
        </div>
        <div>
          <dt className="text-ink-soft">ترتیب</dt>
          <dd className="font-mono" data-latin-nums="true">
            {company.sortOrder}
          </dd>
        </div>
      </dl>
      {error ? <Alert tone="error">{error}</Alert> : null}
      <div className="flex flex-wrap gap-2">
        {company.isActive ? (
          <Button
            type="button"
            variant="danger"
            disabled={loading}
            onClick={() => setConfirmKind("deactivate")}
          >
            {loading && confirmKind === "deactivate"
              ? "در حال غیرفعال‌سازی…"
              : "غیرفعال‌سازی شرکت"}
          </Button>
        ) : (
          <Button
            type="button"
            variant="primary"
            disabled={loading}
            onClick={() => setConfirmKind("reactivate")}
          >
            {loading && confirmKind === "reactivate"
              ? "در حال فعال‌سازی…"
              : "فعال‌سازی مجدد شرکت"}
          </Button>
        )}
        <Button
          type="button"
          variant="danger"
          disabled={loading}
          onClick={() => setConfirmKind("delete")}
        >
          {loading && confirmKind === "delete" ? "در حال حذف…" : "حذف دائم"}
        </Button>
      </div>
      <ConfirmDialog
        open={confirmKind === "deactivate"}
        onClose={() => {
          if (!loading) setConfirmKind(null);
        }}
        message={`شرکت «${company.name}» غیرفعال شود؟ این عمل فقط در صورت نبود پروژه فعال مجاز است.`}
        confirmLabel="غیرفعال‌سازی"
        tone="destructive"
        loading={loading}
        onConfirm={() => void onDeactivate()}
      />
      <ConfirmDialog
        open={confirmKind === "reactivate"}
        onClose={() => {
          if (!loading) setConfirmKind(null);
        }}
        message={`شرکت «${company.name}» دوباره فعال شود؟`}
        confirmLabel="فعال‌سازی"
        loading={loading}
        onConfirm={() => void onReactivate()}
      />
      <ConfirmDialog
        open={confirmKind === "delete"}
        onClose={() => {
          if (!loading) setConfirmKind(null);
        }}
        message={`شرکت «${company.name}» برای همیشه حذف شود؟ در صورت وجود پروژه، تیکت، تراکنش یا مأموریت، عملیات رد می‌شود. این عمل برگشت‌پذیر نیست.`}
        confirmLabel="حذف دائم"
        tone="destructive"
        loading={loading}
        onConfirm={() => void onDelete()}
      />
    </div>
  );
}
