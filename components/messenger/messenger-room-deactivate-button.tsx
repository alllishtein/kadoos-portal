"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { deactivateMessengerRoomAction } from "@/lib/actions/messenger";

type Props = {
  roomId: string;
  isActive: boolean;
};

export function MessengerRoomDeactivateButton({ roomId, isActive }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [confirmOpen, setConfirmOpen] = useState(false);

  async function onDeactivate() {
    setLoading(true);
    setError(undefined);
    const result = await deactivateMessengerRoomAction(roomId);
    if (!result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }
    setConfirmOpen(false);
    setLoading(false);
    router.refresh();
  }

  if (!isActive) {
    return <Alert tone="info">این اتاق غیرفعال است.</Alert>;
  }

  return (
    <div className="flex flex-col items-end gap-2">
      {error ? <Alert tone="error">{error}</Alert> : null}
      <Button
        type="button"
        variant="danger"
        size="sm"
        disabled={loading}
        onClick={() => setConfirmOpen(true)}
      >
        {loading ? "در حال غیرفعال‌سازی…" : "غیرفعال‌سازی اتاق"}
      </Button>
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => {
          if (!loading) setConfirmOpen(false);
        }}
        message="این اتاق غیرفعال شود؟ اعضا دیگر نمی‌توانند پیام جدید بفرستند."
        confirmLabel="غیرفعال‌سازی"
        tone="destructive"
        loading={loading}
        onConfirm={() => void onDeactivate()}
      />
    </div>
  );
}
