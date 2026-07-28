"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { deactivateMessengerRoomAction } from "@/lib/actions/messenger";

type Props = {
  roomId: string;
  isActive: boolean;
};

export function MessengerRoomDeactivateButton({ roomId, isActive }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  async function onDeactivate() {
    if (
      !window.confirm(
        "این اتاق غیرفعال شود؟ اعضا دیگر نمی‌توانند پیام جدید بفرستند.",
      )
    ) {
      return;
    }

    setLoading(true);
    setError(undefined);
    const result = await deactivateMessengerRoomAction(roomId);
    if (!result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }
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
        onClick={() => void onDeactivate()}
      >
        {loading ? "در حال غیرفعال‌سازی…" : "غیرفعال‌سازی اتاق"}
      </Button>
    </div>
  );
}
