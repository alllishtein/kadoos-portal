"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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

  if (!isActive) return null;

  async function onClick() {
    if (
      !window.confirm(
        "دپارتمان غیرفعال شود؟ در صورت وجود تیکت باز، عملیات رد می‌شود.",
      )
    ) {
      return;
    }
    setLoading(true);
    setError(undefined);
    const result = await deactivateDepartmentAction(departmentId);
    if (result && !result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-2">
      {error ? <Alert tone="error">{error}</Alert> : null}
      <Button
        type="button"
        variant="secondary"
        disabled={loading}
        onClick={() => void onClick()}
      >
        {loading ? "…" : "غیرفعال‌سازی دپارتمان"}
      </Button>
    </div>
  );
}
