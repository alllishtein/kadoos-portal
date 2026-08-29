"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import {
  deactivateProjectAction,
  deleteProjectAction,
} from "@/lib/actions/organizations";

type Props = {
  project: {
    id: string;
    name: string;
    code: string | null;
    caseNumber: string | null;
    zone: string | null;
    isActive: boolean;
    company: { id: string; name: string } | null;
    _count: { assignments: number; siteVisits: number };
  };
};

type ConfirmKind = "deactivate" | "delete" | null;

export function ProjectHeader({ project }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [confirmKind, setConfirmKind] = useState<ConfirmKind>(null);

  async function onDeactivate() {
    setLoading(true);
    setError(undefined);
    const result = await deactivateProjectAction(project.id);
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
    const result = await deleteProjectAction(project.id);
    if (result && !result.ok) {
      setError(result.message);
      setLoading(false);
      setConfirmKind(null);
      return;
    }
  }

  return (
    <div className="flex flex-col gap-3 border border-ink/20 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] tracking-wider text-line">
            PROJECT
          </p>
          <h2 className="mt-1 text-lg font-bold">{project.name}</h2>
          {project.code ? (
            <p className="font-mono text-xs text-ink-soft" data-latin-nums="true">
              {project.code}
            </p>
          ) : null}
        </div>
        <Badge>{project.isActive ? "فعال" : "غیرفعال"}</Badge>
      </div>
      <dl className="grid gap-2 text-sm md:grid-cols-3">
        <div>
          <dt className="text-ink-soft">شرکت</dt>
          <dd>{project.company?.name ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-ink-soft">کد رهگیری</dt>
          <dd className="font-mono" data-latin-nums="true">
            {project.code ?? "—"}
          </dd>
        </div>
        <div>
          <dt className="text-ink-soft">شماره پرونده شهرسازی</dt>
          <dd className="font-mono" data-latin-nums="true">
            {project.caseNumber ?? "—"}
          </dd>
        </div>
        <div>
          <dt className="text-ink-soft">منطقه</dt>
          <dd>{project.zone ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-ink-soft">تخصیص‌ها</dt>
          <dd className="font-mono" data-latin-nums="true">
            {project._count.assignments}
          </dd>
        </div>
        <div>
          <dt className="text-ink-soft">بازدیدها</dt>
          <dd className="font-mono" data-latin-nums="true">
            {project._count.siteVisits}
          </dd>
        </div>
      </dl>
      {error ? <Alert tone="error">{error}</Alert> : null}
      <div className="flex flex-wrap gap-2">
        {project.isActive ? (
          <Button
            type="button"
            variant="danger"
            disabled={loading}
            onClick={() => setConfirmKind("deactivate")}
          >
            {loading && confirmKind === "deactivate"
              ? "در حال غیرفعال‌سازی…"
              : "غیرفعال‌سازی پروژه"}
          </Button>
        ) : null}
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
        message={`پروژه «${project.name}» غیرفعال شود؟ در صورت وجود تخصیص یا بازدید فعال، عملیات رد می‌شود.`}
        confirmLabel="غیرفعال‌سازی"
        tone="destructive"
        loading={loading}
        onConfirm={() => void onDeactivate()}
      />
      <ConfirmDialog
        open={confirmKind === "delete"}
        onClose={() => {
          if (!loading) setConfirmKind(null);
        }}
        message={`پروژه «${project.name}» برای همیشه حذف شود؟ در صورت وجود بازدید یا تراکنش مالی، عملیات رد می‌شود. این عمل برگشت‌پذیر نیست.`}
        confirmLabel="حذف دائم"
        tone="destructive"
        loading={loading}
        onConfirm={() => void onDelete()}
      />
    </div>
  );
}
