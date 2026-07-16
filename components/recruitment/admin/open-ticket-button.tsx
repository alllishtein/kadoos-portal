"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { openTicketAction } from "@/lib/actions/recruitment";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

type OpenTicketButtonProps = {
  submissionId: string;
  existingTicketId?: string | null;
};

export function OpenTicketButton({
  submissionId,
  existingTicketId,
}: OpenTicketButtonProps) {
  const router = useRouter();
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  if (existingTicketId) {
    return (
      <Button
        type="button"
        variant="secondary"
        onClick={() => router.push(`/tickets/${existingTicketId}`)}
      >
        مشاهده تیکت
      </Button>
    );
  }

  async function onOpen() {
    setLoading(true);
    setError(undefined);
    try {
      const result = await openTicketAction(submissionId);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      const ticketId = (result.data as { ticketId?: string } | undefined)?.ticketId;
      router.refresh();
      if (ticketId) router.push(`/tickets/${ticketId}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {error ? <Alert tone="error">{error}</Alert> : null}
      <Button type="button" onClick={() => void onOpen()} loading={loading}>
        ایجاد / اطمینان از تیکت
      </Button>
    </div>
  );
}
