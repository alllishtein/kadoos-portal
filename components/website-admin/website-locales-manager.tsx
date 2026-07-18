"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCmsToast } from "@/components/website-admin/cms-toast";
import { upsertWebsiteLocaleAction } from "@/lib/actions/website";

export type LocaleRow = {
  id: string;
  code: string;
  name: string;
  direction: string;
  isDefault: boolean;
  isActive: boolean;
  sortOrder: number;
};

export function WebsiteLocalesManager({ locales }: { locales: LocaleRow[] }) {
  const router = useRouter();
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [direction, setDirection] = useState<"rtl" | "ltr">("rtl");

  return (
    <div className="flex flex-col gap-4">
      <form
        className="grid gap-3 border border-ink/15 bg-paper-dim/30 p-3 sm:grid-cols-4"
        onSubmit={(event) => {
          event.preventDefault();
          startTransition(async () => {
            const result = await upsertWebsiteLocaleAction({
              code: code.trim().toLowerCase(),
              name: name.trim(),
              direction,
              isActive: true,
              isDefault: false,
              sortOrder: locales.length * 10,
            });
            if (!result.ok) {
              toast(result.message, "error");
              return;
            }
            toast("زبان ذخیره شد.");
            setCode("");
            setName("");
            router.refresh();
          });
        }}
      >
        <label className="flex flex-col gap-1 text-sm">
          کد
          <Input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="en"
            required
            data-latin-nums="true"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          نام
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="English"
            required
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          جهت
          <select
            value={direction}
            onChange={(e) => setDirection(e.target.value as "rtl" | "ltr")}
            className="h-11 border border-ink/25 bg-paper px-3"
          >
            <option value="rtl">RTL</option>
            <option value="ltr">LTR</option>
          </select>
        </label>
        <div className="flex items-end">
          <Button type="submit" disabled={pending} className="w-full">
            افزودن زبان
          </Button>
        </div>
      </form>

      <ul className="divide-y divide-ink/10 border border-ink/15">
        {locales.map((locale) => (
          <li
            key={locale.id}
            className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm"
          >
            <div>
              <span className="font-medium text-ink">{locale.name}</span>{" "}
              <span className="font-mono text-xs text-ink-soft" data-latin-nums="true">
                {locale.code}
              </span>
              {locale.isDefault ? (
                <span className="ms-2 border border-blueprint/40 px-1.5 text-[10px] text-blueprint-deep">
                  پیش‌فرض
                </span>
              ) : null}
            </div>
            <div className="flex items-center gap-2 text-xs text-ink-soft">
              <span>{locale.direction}</span>
              <span>{locale.isActive ? "فعال" : "غیرفعال"}</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={pending || locale.isDefault}
                onClick={() => {
                  startTransition(async () => {
                    const result = await upsertWebsiteLocaleAction({
                      id: locale.id,
                      code: locale.code,
                      name: locale.name,
                      direction: locale.direction === "ltr" ? "ltr" : "rtl",
                      isActive: locale.isActive,
                      isDefault: true,
                      sortOrder: locale.sortOrder,
                    });
                    if (!result.ok) {
                      toast(result.message, "error");
                      return;
                    }
                    toast("زبان پیش‌فرض به‌روز شد.");
                    router.refresh();
                  });
                }}
              >
                پیش‌فرض
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
