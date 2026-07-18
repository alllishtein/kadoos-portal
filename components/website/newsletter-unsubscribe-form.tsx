"use client";

import { useState, useTransition } from "react";

import { WebsiteButton } from "@/components/website/website-button";
import { WebsiteContainer } from "@/components/website/website-container";

/**
 * Public unsubscribe form — posts to public API.
 */
export function NewsletterUnsubscribeForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <WebsiteContainer className="max-w-md py-16">
      <p className="website-eyebrow text-line" data-latin-nums="true">
        {"// UNSUBSCRIBE"}
      </p>
      <h1 className="website-h1 mt-3 text-ink">لغو عضویت خبرنامه</h1>
      <p className="website-body mt-3 text-ink-soft">
        ایمیل خود را وارد کنید تا از فهرست خبرنامه خارج شوید.
      </p>
      <form
        className="mt-6 flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          startTransition(async () => {
            const res = await fetch("/api/website/newsletter/unsubscribe", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email }),
            });
            if (!res.ok) {
              setMessage("لغو عضویت ناموفق بود. ایمیل را بررسی کنید.");
              return;
            }
            setMessage("عضویت لغو شد.");
          });
        }}
      >
        <label className="flex flex-col gap-1 text-sm">
          ایمیل
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-11 border border-ink/25 bg-paper px-3"
            dir="ltr"
          />
        </label>
        <WebsiteButton type="submit" disabled={pending}>
          لغو عضویت
        </WebsiteButton>
      </form>
      {message ? (
        <p className="mt-4 text-sm text-ink-soft" role="status">
          {message}
        </p>
      ) : null}
    </WebsiteContainer>
  );
}
