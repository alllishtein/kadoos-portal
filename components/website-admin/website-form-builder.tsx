"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCmsToast } from "@/components/website-admin/cms-toast";
import { buildWebsiteFormAction } from "@/lib/actions/website";

type FieldDraft = {
  name: string;
  label: string;
  type: "text" | "email" | "tel" | "textarea" | "select" | "checkbox" | "number" | "url";
  required: boolean;
  options: string;
};

const EMPTY_FIELD: FieldDraft = {
  name: "",
  label: "",
  type: "text",
  required: false,
  options: "",
};

/**
 * Admin-created CUSTOM form builder (Sprint 14).
 */
export function WebsiteFormBuilder({
  existing,
}: {
  existing?: {
    id: string;
    slug: string;
    title: string;
    description: string | null;
    fields: FieldDraft[];
    thankYouPath: string | null;
    createTicket: boolean;
  };
}) {
  const router = useRouter();
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();
  const [slug, setSlug] = useState(existing?.slug ?? "");
  const [title, setTitle] = useState(existing?.title ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [thankYouPath, setThankYouPath] = useState(existing?.thankYouPath ?? "");
  const [createTicket, setCreateTicket] = useState(existing?.createTicket ?? false);
  const [fields, setFields] = useState<FieldDraft[]>(
    existing?.fields?.length ? existing.fields : [{ ...EMPTY_FIELD }],
  );

  function updateField(index: number, patch: Partial<FieldDraft>) {
    setFields((prev) =>
      prev.map((field, i) => (i === index ? { ...field, ...patch } : field)),
    );
  }

  return (
    <form
      className="flex flex-col gap-4 border border-ink/15 bg-paper-dim/20 p-4"
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(async () => {
          const payload = {
            id: existing?.id,
            kind: "CUSTOM" as const,
            slug: slug.trim(),
            title: title.trim(),
            description: description.trim() || null,
            thankYouPath: thankYouPath.trim() || null,
            createTicket,
            isActive: true,
            fields: fields
              .filter((f) => f.name.trim() && f.label.trim())
              .map((f) => ({
                name: f.name.trim(),
                label: f.label.trim(),
                type: f.type,
                required: f.required,
                options:
                  f.type === "select"
                    ? f.options
                        .split(",")
                        .map((o) => o.trim())
                        .filter(Boolean)
                    : undefined,
              })),
          };
          const result = await buildWebsiteFormAction(payload);
          if (!result.ok) {
            toast(result.message, "error");
            return;
          }
          toast("فرم ذخیره شد.");
          router.refresh();
        });
      }}
    >
      <h3 className="text-sm font-semibold text-ink">سازنده فرم پویا</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          اسلاگ
          <Input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            required
            data-latin-nums="true"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          عنوان
          <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <label className="flex flex-col gap-1 text-sm sm:col-span-2">
          توضیحات
          <Input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          مسیر تشکر
          <Input
            value={thankYouPath}
            onChange={(e) => setThankYouPath(e.target.value)}
            placeholder="/contact/thanks"
            data-latin-nums="true"
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={createTicket}
            onChange={(e) => setCreateTicket(e.target.checked)}
          />
          ایجاد تیکت ERP از طریق intake موجود
        </label>
      </div>

      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium text-ink">فیلدها</p>
        {fields.map((field, index) => (
          <div
            key={index}
            className="grid gap-2 border border-ink/10 bg-paper p-3 sm:grid-cols-5"
          >
            <Input
              placeholder="name"
              value={field.name}
              onChange={(e) => updateField(index, { name: e.target.value })}
              data-latin-nums="true"
            />
            <Input
              placeholder="برچسب"
              value={field.label}
              onChange={(e) => updateField(index, { label: e.target.value })}
            />
            <select
              value={field.type}
              onChange={(e) =>
                updateField(index, {
                  type: e.target.value as FieldDraft["type"],
                })
              }
              className="h-11 border border-ink/25 bg-paper px-2 text-sm"
            >
              {["text", "email", "tel", "textarea", "select", "checkbox", "number", "url"].map(
                (t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ),
              )}
            </select>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={field.required}
                onChange={(e) =>
                  updateField(index, { required: e.target.checked })
                }
              />
              اجباری
            </label>
            <Input
              placeholder="گزینه‌ها (با کاما)"
              value={field.options}
              onChange={(e) => updateField(index, { options: e.target.value })}
              disabled={field.type !== "select"}
            />
          </div>
        ))}
        <div className="flex gap-2">
          <Button
            type="button"
            variant="ghost"
            onClick={() => setFields((prev) => [...prev, { ...EMPTY_FIELD }])}
          >
            افزودن فیلد
          </Button>
          <Button type="submit" disabled={pending}>
            ذخیره فرم
          </Button>
        </div>
      </div>
    </form>
  );
}
