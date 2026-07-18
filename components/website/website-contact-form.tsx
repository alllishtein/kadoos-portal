"use client";

import { useState, useTransition } from "react";

import { WebsiteButton } from "@/components/website/website-button";

type ContactFormProps = {
  formSlug?: string;
};

/**
 * Public contact form — submits to Website intake → ERP Ticket (SUPPORT).
 */
export function WebsiteContactForm({ formSlug = "contact" }: ContactFormProps) {
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<"idle" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<FileList | null>(null);

  return (
    <form
      className="grid gap-4 border border-ink/15 bg-paper p-5 sm:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        startTransition(async () => {
          try {
            setStatus("idle");
            const attachmentMediaIds: string[] = [];
            if (files) {
              for (const file of Array.from(files).slice(0, 3)) {
                const fd = new FormData();
                fd.set("file", file);
                const upload = await fetch("/api/website/media/upload", {
                  method: "POST",
                  body: fd,
                });
                const uploaded = (await upload.json()) as { id?: string; error?: string };
                if (!upload.ok || !uploaded.id) {
                  throw new Error(uploaded.error ?? "upload");
                }
                attachmentMediaIds.push(uploaded.id);
              }
            }

            const res = await fetch("/api/website/forms/submit", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                formSlug,
                locale: "fa",
                payload: {
                  name: String(data.get("name") ?? ""),
                  email: String(data.get("email") ?? ""),
                  phone: String(data.get("phone") ?? ""),
                  department: String(data.get("department") ?? "general"),
                  message: String(data.get("message") ?? ""),
                  attachmentMediaIds,
                  website_hp: String(data.get("website_hp") ?? ""),
                },
              }),
            });
            const json = (await res.json()) as { message?: string; ok?: boolean };
            if (!res.ok) {
              setStatus("error");
              setMessage(json.message ?? "ارسال ناموفق بود.");
              return;
            }
            setStatus("ok");
            setMessage("پیام شما ثبت شد. تیم ارتباط به‌زودی پیگیری می‌کند.");
            form.reset();
            setFiles(null);
          } catch {
            setStatus("error");
            setMessage("خطا در ارسال. لطفاً دوباره تلاش کنید.");
          }
        });
      }}
    >
      <p className="website-eyebrow text-line" data-latin-nums="true">
        {"// CONTACT FORM"}
      </p>
      <h3 className="website-h3 text-ink">ارسال پیام</h3>
      <p className="website-small text-ink-soft">
        پیام شما به‌عنوان درخواست پشتیبانی در سامانه ثبت می‌شود — بدون افشای جزئیات داخلی.
      </p>

      {/* Honeypot */}
      <label className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
        شرکت
        <input type="text" name="website_hp" tabIndex={-1} autoComplete="off" />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        نام
        <input
          name="name"
          required
          minLength={2}
          className="h-11 border border-ink/25 bg-paper px-3"
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          تلفن
          <input
            name="phone"
            required
            minLength={8}
            className="h-11 border border-ink/25 bg-paper px-3"
            dir="ltr"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          ایمیل (اختیاری)
          <input
            name="email"
            type="email"
            className="h-11 border border-ink/25 bg-paper px-3"
            dir="ltr"
          />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-sm">
        واحد
        <select
          name="department"
          defaultValue="general"
          className="h-11 border border-ink/25 bg-paper px-3"
        >
          <option value="general">اداری عمومی</option>
          <option value="engineering">مهندسی</option>
          <option value="projects">پروژه‌ها</option>
          <option value="hr">منابع انسانی</option>
          <option value="legal">حقوقی</option>
          <option value="other">سایر</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        پیام
        <textarea
          name="message"
          required
          minLength={10}
          rows={5}
          className="border border-ink/25 bg-paper px-3 py-2"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        پیوست (اختیاری، حداکثر ۳ فایل)
        <input
          type="file"
          multiple
          accept="image/*,.pdf,.doc,.docx"
          onChange={(event) => setFiles(event.target.files)}
          className="text-sm"
        />
      </label>

      {status !== "idle" ? (
        <p
          className={`website-small ${status === "ok" ? "text-ink" : "text-signal"}`}
          role="status"
        >
          {message}
        </p>
      ) : null}

      <WebsiteButton type="submit" variant="signal" disabled={pending}>
        {pending ? "در حال ارسال…" : "ارسال پیام"}
      </WebsiteButton>
    </form>
  );
}
