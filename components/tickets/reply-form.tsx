"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { addTicketReplyAction } from "@/lib/actions/tickets";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";

type ReplyFormProps = {
  ticketId: string;
};

export function ReplyForm({ ticketId }: ReplyFormProps) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(undefined);
    setLoading(true);
    try {
      const result = await addTicketReplyAction(ticketId, { body });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setBody("");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      {error ? (
        <Alert tone="error" title="ارسال پاسخ ناموفق">
          {error}
        </Alert>
      ) : null}
      <FormField id="reply-body" label="پاسخ جدید">
        <textarea
          id="reply-body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          required
          rows={4}
          maxLength={10_000}
          className="w-full rounded-[var(--radius-sm)] border border-ink/25 bg-paper px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-line"
        />
      </FormField>
      <Button type="submit" loading={loading} className="self-start">
        ارسال پاسخ
      </Button>
    </form>
  );
}
