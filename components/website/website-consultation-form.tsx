"use client";

import { useState, useTransition } from "react";

import { WebsiteButton } from "@/components/website/website-button";

/**
 * Engineering consultation request — INQUIRY form → ERP Ticket (SUPPORT).
 */
export function WebsiteConsultationForm({
  formSlug = "consultation",
}: {
  formSlug?: string;
}) {
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<"idle" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  return (
    <form
      className="grid gap-4 border border-ink/15 bg-paper p-5 sm:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        startTransition(async () => {
          try {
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
                  service: String(data.get("service") ?? ""),
                  projectType: String(data.get("projectType") ?? ""),
                  budgetRange: String(data.get("budgetRange") ?? ""),
                  preferredCallback: String(data.get("preferredCallback") ?? ""),
                  message: String(data.get("message") ?? ""),
                  website_hp: String(data.get("website_hp") ?? ""),
                },
              }),
            });
            const json = (await res.json()) as { message?: string };
            if (!res.ok) {
              setStatus("error");
              setMessage(json.message ?? "ارسال ناموفق بود.");
              return;
            }
            setStatus("ok");
            setMessage("درخواست مشاوره ثبت شد. به‌زودی تماس گرفته می‌شود.");
            form.reset();
          } catch {
            setStatus("error");
            setMessage("خطا در ارسال. لطفاً دوباره تلاش کنید.");
          }
        });
      }}
    >
      <p className="website-eyebrow text-line" data-latin-nums="true">
        {"// CONSULTATION"}
      </p>
      <h3 className="website-h3 text-ink">درخواست مشاوره مهندسی</h3>
      <p className="website-small text-ink-soft">
        مشخصات پروژه را وارد کنید تا تیم فنی پیگیری کند.
      </p>

      <label className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
        شرکت
        <input type="text" name="website_hp" tabIndex={-1} autoComplete="off" />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        نام
        <input name="name" required minLength={2} className="h-11 border border-ink/25 bg-paper px-3" />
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
        خدمت مورد نظر
        <select name="service" required className="h-11 border border-ink/25 bg-paper px-3">
          <option value="EPC">EPC</option>
          <option value="عمران">عمران</option>
          <option value="مکانیک">مکانیک</option>
          <option value="برق">برق</option>
          <option value="مدیریت پروژه">مدیریت پروژه</option>
          <option value="مشاوره">مشاوره</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        نوع پروژه
        <input
          name="projectType"
          required
          placeholder="مثلاً کارخانه، ساختمان، خط انتقال"
          className="h-11 border border-ink/25 bg-paper px-3"
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          محدوده بودجه
          <select name="budgetRange" required className="h-11 border border-ink/25 bg-paper px-3">
            <option value="نامشخص">نامشخص</option>
            <option value="زیر ۵ میلیارد">زیر ۵ میلیارد</option>
            <option value="۵ تا ۲۰ میلیارد">۵ تا ۲۰ میلیارد</option>
            <option value="بالای ۲۰ میلیارد">بالای ۲۰ میلیارد</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          زمان تماس ترجیحی
          <select
            name="preferredCallback"
            required
            className="h-11 border border-ink/25 bg-paper px-3"
          >
            <option value="ساعات اداری">ساعات اداری</option>
            <option value="صبح">صبح</option>
            <option value="عصر">عصر</option>
          </select>
        </label>
      </div>
      <label className="flex flex-col gap-1 text-sm">
        توضیحات (اختیاری)
        <textarea name="message" rows={4} className="border border-ink/25 bg-paper px-3 py-2" />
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
        {pending ? "در حال ارسال…" : "ثبت درخواست مشاوره"}
      </WebsiteButton>
    </form>
  );
}
