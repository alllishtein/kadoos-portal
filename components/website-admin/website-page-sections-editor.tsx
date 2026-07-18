"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCmsToast } from "@/components/website-admin/cms-toast";
import { CmsEmptyState } from "@/components/website-admin/cms-ui";
import { upsertWebsiteSectionAction } from "@/lib/actions/website";

export type PageSectionRow = {
  id: string;
  key: string;
  title: string | null;
  sortOrder: number;
  isVisible: boolean;
  data: unknown;
};

type WebsitePageSectionsEditorProps = {
  pageId: string;
  pageTitle: string;
  sections: PageSectionRow[];
  onClose: () => void;
};

/**
 * JSON section editor for WebsitePage — extends existing Pages CMS (no second CMS).
 */
export function WebsitePageSectionsEditor({
  pageId,
  pageTitle,
  sections,
  onClose,
}: WebsitePageSectionsEditorProps) {
  const router = useRouter();
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();
  const [selectedKey, setSelectedKey] = useState(sections[0]?.key ?? "");
  const [creating, setCreating] = useState(false);

  const selected = sections.find((section) => section.key === selectedKey) ?? null;

  return (
    <div className="flex flex-col gap-4 border border-ink/20 bg-paper p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-ink">بخش‌های صفحه</p>
          <p className="website-caption text-ink-soft">{pageTitle}</p>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setCreating(true);
              setSelectedKey("");
            }}
          >
            بخش جدید
          </Button>
          <Button type="button" variant="ghost" onClick={onClose}>
            بستن
          </Button>
        </div>
      </div>

      {sections.length === 0 && !creating ? (
        <CmsEmptyState
          title="بخشی ثبت نشده"
          description="پس از راه‌اندازی اولیه CMS، بخش‌ها از محتوای ثابت seed می‌شوند."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
          <ul className="flex flex-col gap-1 border border-ink/10 p-2">
            {sections.map((section) => (
              <li key={section.id}>
                <button
                  type="button"
                  className={`w-full px-2 py-2 text-start text-sm ${
                    selectedKey === section.key && !creating
                      ? "bg-blueprint text-paper"
                      : "text-ink hover:bg-paper-dim"
                  }`}
                  onClick={() => {
                    setCreating(false);
                    setSelectedKey(section.key);
                  }}
                >
                  <span className="font-mono text-xs" data-latin-nums="true">
                    {section.key}
                  </span>
                  {section.title ? (
                    <span className="mt-0.5 block text-xs opacity-80">
                      {section.title}
                    </span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>

          {(creating || selected) && (
            <SectionForm
              key={creating ? "create" : selected?.key ?? "edit"}
              pageId={pageId}
              mode={creating ? "create" : "edit"}
              initial={creating ? null : selected}
              pending={pending}
              onSubmit={(payload) => {
                startTransition(async () => {
                  const result = await upsertWebsiteSectionAction(payload);
                  if (!result.ok) {
                    toast(result.message, "error");
                    return;
                  }
                  toast("بخش ذخیره شد.");
                  setCreating(false);
                  if (payload.key) setSelectedKey(payload.key);
                  router.refresh();
                });
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}

function SectionForm({
  pageId,
  mode,
  initial,
  pending,
  onSubmit,
}: {
  pageId: string;
  mode: "create" | "edit";
  initial: PageSectionRow | null;
  pending: boolean;
  onSubmit: (payload: {
    pageId: string;
    key: string;
    title: string | null;
    sortOrder: number;
    isVisible: boolean;
    data: Record<string, unknown> | unknown[];
  }) => void;
}) {
  const { toast } = useCmsToast();
  const [jsonText, setJsonText] = useState(
    JSON.stringify(initial?.data ?? {}, null, 2),
  );

  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        let data: Record<string, unknown> | unknown[];
        try {
          data = JSON.parse(jsonText) as Record<string, unknown> | unknown[];
          if (data === null || typeof data !== "object") {
            throw new Error("invalid");
          }
        } catch {
          toast("JSON بخش نامعتبر است.", "error");
          return;
        }
        onSubmit({
          pageId,
          key: String(form.get("key") ?? "").trim(),
          title: String(form.get("title") ?? "").trim() || null,
          sortOrder: Number(form.get("sortOrder") ?? 0),
          isVisible: form.get("isVisible") === "on",
          data,
        });
      }}
    >
      <h3 className="text-sm font-semibold text-ink">
        {mode === "create" ? "ایجاد بخش" : "ویرایش بخش"}
      </h3>
      <label className="flex flex-col gap-1 text-sm">
        کلید بخش
        <Input
          name="key"
          required
          defaultValue={initial?.key}
          readOnly={mode === "edit"}
          dir="ltr"
          pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        عنوان نمایشی
        <Input name="title" defaultValue={initial?.title ?? ""} />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        ترتیب
        <Input
          name="sortOrder"
          type="number"
          min={0}
          defaultValue={initial?.sortOrder ?? 0}
        />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="isVisible"
          defaultChecked={initial?.isVisible ?? true}
        />
        قابل نمایش در سایت
      </label>
      <label className="flex flex-col gap-1 text-sm">
        داده JSON
        <textarea
          value={jsonText}
          onChange={(event) => setJsonText(event.target.value)}
          rows={16}
          dir="ltr"
          className="border border-ink/25 bg-paper p-3 font-mono text-xs"
          spellCheck={false}
        />
      </label>
      <div>
        <Button type="submit" loading={pending}>
          ذخیره بخش
        </Button>
      </div>
    </form>
  );
}
