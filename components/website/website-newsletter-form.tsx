"use client";

import { useState, useTransition } from "react";

import { WebsiteButton } from "@/components/website/website-button";
import { cn } from "@/lib/utils/cn";

type WebsiteNewsletterFormProps = {
  source?: string;
  /** `dark` for blueprint slabs; `light` for paper/hairline footer inset. */
  surface?: "dark" | "light";
};

/**
 * Footer / band newsletter subscribe — CMS list, future ESP reserved.
 */
export function WebsiteNewsletterForm({
  source = "/footer",
  surface = "dark",
}: WebsiteNewsletterFormProps) {
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<"idle" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");
  const isLight = surface === "light";

  return (
    <form
      className="flex flex-col gap-3 sm:flex-row sm:items-end"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        startTransition(async () => {
          try {
            const res = await fetch("/api/website/newsletter/subscribe", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                email: String(data.get("email") ?? ""),
                name: String(data.get("name") ?? "") || null,
                source,
                website_hp: String(data.get("website_hp") ?? ""),
              }),
            });
            const json = (await res.json()) as { message?: string };
            if (!res.ok) {
              setStatus("error");
              setMessage(json.message ?? "ثبت‌نام ناموفق بود.");
              return;
            }
            setStatus("ok");
            setMessage("عضویت خبرنامه ثبت شد.");
            form.reset();
          } catch {
            setStatus("error");
            setMessage("خطا در ثبت‌نام.");
          }
        });
      }}
    >
      <label className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
        شرکت
        <input type="text" name="website_hp" tabIndex={-1} autoComplete="off" />
      </label>
      <label
        className={cn(
          "flex flex-1 flex-col gap-1 text-sm",
          isLight ? "text-ink" : "text-paper",
        )}
      >
        ایمیل خبرنامه
        <input
          name="email"
          type="email"
          required
          className={cn(
            "h-11 px-3",
            isLight
              ? "border border-ink/20 bg-paper text-ink"
              : "border border-paper/30 bg-blueprint text-paper",
          )}
          dir="ltr"
          placeholder="you@example.com"
        />
      </label>
      <WebsiteButton
        type="submit"
        variant="signal"
        surface={isLight ? "default" : "dark"}
        disabled={pending}
      >
        {pending ? "…" : "عضویت"}
      </WebsiteButton>
      {status !== "idle" ? (
        <p
          className={cn(
            "website-caption w-full",
            isLight ? "text-ink-soft" : "text-paper/80",
          )}
          role="status"
        >
          {message}
        </p>
      ) : null}
    </form>
  );
}
