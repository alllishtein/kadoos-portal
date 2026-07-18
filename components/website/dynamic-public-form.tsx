"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Field = {
  name: string;
  label: string;
  type: string;
  required: boolean;
  placeholder?: string;
  options?: string[];
  helpText?: string;
};

export function DynamicPublicForm({
  form,
}: {
  form: {
    id: string;
    slug: string;
    title: string;
    description: string | null;
    thankYouPath: string | null;
    fields: Field[];
  };
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [values, setValues] = useState<Record<string, string | boolean>>({});

  return (
    <form
      className="mx-auto flex w-full max-w-xl flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setError(null);
        startTransition(async () => {
          const payload: Record<string, unknown> = {};
          for (const field of form.fields) {
            payload[field.name] = values[field.name] ?? "";
          }
          const res = await fetch("/api/website/forms/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              formId: form.id,
              formSlug: form.slug,
              locale: "fa",
              payload,
            }),
          });
          if (!res.ok) {
            const body = (await res.json().catch(() => null)) as {
              message?: string;
            } | null;
            setError(body?.message ?? "ارسال ناموفق بود.");
            return;
          }
          if (form.thankYouPath) {
            router.push(form.thankYouPath);
            return;
          }
          setError(null);
          setValues({});
          alert("ارسال شد.");
        });
      }}
    >
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-ink">{form.title}</h1>
        {form.description ? (
          <p className="text-sm text-ink-soft">{form.description}</p>
        ) : null}
      </header>

      {form.fields.map((field) => (
        <label key={field.name} className="flex flex-col gap-1 text-sm">
          {field.label}
          {field.required ? <span className="text-signal"> *</span> : null}
          {field.type === "textarea" ? (
            <textarea
              required={field.required}
              className="min-h-28 border border-ink/25 bg-paper p-3"
              placeholder={field.placeholder}
              value={String(values[field.name] ?? "")}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, [field.name]: e.target.value }))
              }
            />
          ) : field.type === "select" ? (
            <select
              required={field.required}
              className="h-11 border border-ink/25 bg-paper px-3"
              value={String(values[field.name] ?? "")}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, [field.name]: e.target.value }))
              }
            >
              <option value="">انتخاب کنید</option>
              {(field.options ?? []).map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          ) : field.type === "checkbox" ? (
            <input
              type="checkbox"
              checked={Boolean(values[field.name])}
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  [field.name]: e.target.checked,
                }))
              }
            />
          ) : (
            <Input
              type={
                field.type === "email" || field.type === "tel" || field.type === "number" || field.type === "url"
                  ? field.type
                  : "text"
              }
              required={field.required}
              placeholder={field.placeholder}
              value={String(values[field.name] ?? "")}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, [field.name]: e.target.value }))
              }
            />
          )}
          {field.helpText ? (
            <span className="text-xs text-ink-soft">{field.helpText}</span>
          ) : null}
        </label>
      ))}

      {error ? <p className="text-sm text-signal">{error}</p> : null}
      <Button type="submit" disabled={pending}>
        ارسال
      </Button>
    </form>
  );
}
