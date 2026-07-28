"use client";

import { useState, type FormEvent } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";

type Props = {
  roomId: string;
  disabled?: boolean;
  onSent?: () => void;
};

export function MessengerComposer({ roomId, disabled = false, onSent }: Props) {
  const [body, setBody] = useState("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = body.trim();
    if (!trimmed || disabled) return;

    setLoading(true);
    setError(undefined);

    try {
      const res = await fetch(`/api/messenger/rooms/${roomId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: trimmed }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(data.message ?? "ارسال پیام ناموفق بود.");
        setLoading(false);
        return;
      }
      setBody("");
      setLoading(false);
      onSent?.();
    } catch {
      setError("ارسال پیام ناموفق بود.");
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-2 border border-ink/20 bg-paper p-3"
    >
      {error ? <Alert tone="error">{error}</Alert> : null}
      <FormField id="message-body" label="پیام">
        <textarea
          id="message-body"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          disabled={disabled || loading}
          rows={3}
          maxLength={10_000}
          className="w-full resize-y border border-ink/25 bg-paper px-3 py-2 text-sm disabled:opacity-60"
          placeholder="پیام خود را بنویسید…"
        />
      </FormField>
      <div className="flex justify-end">
        <Button type="submit" disabled={disabled || loading || !body.trim()}>
          {loading ? "در حال ارسال…" : "ارسال"}
        </Button>
      </div>
    </form>
  );
}
