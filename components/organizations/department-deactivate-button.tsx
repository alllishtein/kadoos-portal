"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { deactivateDepartmentAction } from "@/lib/actions/organizations";

type Props = {
  departmentId: string;
  isActive: boolean;
};

export function DepartmentDeactivateButton({
  departmentId,
  isActive,
}: Props) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!isActive) return null;

  async function onConfirm() {
    setLoading(true);
    setError(undefined);
    const result = await deactivateDepartmentAction(departmentId);
    if (result && !result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }
    setConfirmOpen(false);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-2">
      {error ? <Alert tone="error">{error}</Alert> : null}
      <Button
        type="button"
        variant="secondary"
        disabled={loading}
        onClick={() => setConfirmOpen(true)}
      >
        {loading ? "…" : "غیرفعال‌سازی دپارتمان"}
      </Button>
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => {
          if (!loading) setConfirmOpen(false);
        }}
        message="دپارتمان غیرفعال شود؟ در صورت وجود تیکت باز، عملیات رد می‌شود."
        confirmLabel="غیرفعال‌سازی"
        tone="destructive"
        loading={loading}
        onConfirm={() => void onConfirm()}
      />
    </div>
  );
}
