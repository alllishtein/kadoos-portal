"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import {
  deactivateDepartmentAction,
  deleteDepartmentAction,
} from "@/lib/actions/organizations";

type Props = {
  departmentId: string;
  departmentName: string;
  isActive: boolean;
};

type ConfirmKind = "deactivate" | "delete" | null;

export function DepartmentDeactivateButton({
  departmentId,
  departmentName,
  isActive,
}: Props) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [confirmKind, setConfirmKind] = useState<ConfirmKind>(null);

  async function onDeactivate() {
    setLoading(true);
    setError(undefined);
    const result = await deactivateDepartmentAction(departmentId);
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
    const result = await deleteDepartmentAction(departmentId);
    if (result && !result.ok) {
      setError(result.message);
      setLoading(false);
      setConfirmKind(null);
      return;
    }
  }

  return (
    <div className="flex flex-col items-end gap-2">
      {error ? <Alert tone="error">{error}</Alert> : null}
      <div className="flex flex-wrap justify-end gap-2">
        {isActive ? (
          <Button
            type="button"
            variant="secondary"
            disabled={loading}
            onClick={() => setConfirmKind("deactivate")}
          >
            {loading && confirmKind === "deactivate"
              ? "…"
              : "غیرفعال‌سازی دپارتمان"}
          </Button>
        ) : null}
        <Button
          type="button"
          variant="danger"
          disabled={loading}
          onClick={() => setConfirmKind("delete")}
        >
          {loading && confirmKind === "delete" ? "…" : "حذف دائم"}
        </Button>
      </div>
      <ConfirmDialog
        open={confirmKind === "deactivate"}
        onClose={() => {
          if (!loading) setConfirmKind(null);
        }}
        message={`دپارتمان «${departmentName}» غیرفعال شود؟ در صورت وجود تیکت باز، عملیات رد می‌شود.`}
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
        message={`دپارتمان «${departmentName}» برای همیشه حذف شود؟ در صورت وجود تیکت یا اتاق گفتگو، عملیات رد می‌شود. این عمل برگشت‌پذیر نیست.`}
        confirmLabel="حذف دائم"
        tone="destructive"
        loading={loading}
        onConfirm={() => void onDelete()}
      />
    </div>
  );
}
