"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCmsToast } from "@/components/website-admin/cms-toast";
import {
  CmsConfirmButton,
  CmsEmptyState,
} from "@/components/website-admin/cms-ui";
import {
  deleteWebsiteAnnouncementAction,
  upsertWebsiteAnnouncementAction,
} from "@/lib/actions/website";

export type AnnouncementRow = {
  id: string;
  slug: string;
  title: string;
  body: string | null;
  href: string | null;
  ctaLabel: string | null;
  tone: string;
  isSticky: boolean;
  isActive: boolean;
  sortOrder: number;
};

export function WebsiteAnnouncementsManager({
  items,
}: {
  items: AnnouncementRow[];
}) {
  const router = useRouter();
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [href, setHref] = useState("");
  const [tone, setTone] = useState<"info" | "warn" | "promo">("info");

  return (
    <div className="flex flex-col gap-4">
      <form
        className="grid gap-3 border border-ink/15 bg-paper-dim/30 p-3 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          startTransition(async () => {
            const result = await upsertWebsiteAnnouncementAction({
              slug: slug.trim(),
              title: title.trim(),
              body: body.trim() || null,
              href: href.trim() || null,
              ctaLabel: href.trim() ? "مشاهده" : null,
              tone,
              isSticky: true,
              isActive: true,
              sortOrder: items.length * 10,
            });
            if (!result.ok) {
              toast(result.message, "error");
              return;
            }
            toast("اعلان ذخیره شد.");
            setSlug("");
            setTitle("");
            setBody("");
            setHref("");
            router.refresh();
          });
        }}
      >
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
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </label>
        <label className="flex flex-col gap-1 text-sm sm:col-span-2">
          متن
          <Input value={body} onChange={(e) => setBody(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          لینک
          <Input
            value={href}
            onChange={(e) => setHref(e.target.value)}
            placeholder="/consultation"
            data-latin-nums="true"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          لحن
          <select
            value={tone}
            onChange={(e) =>
              setTone(e.target.value as "info" | "warn" | "promo")
            }
            className="h-11 border border-ink/25 bg-paper px-3"
          >
            <option value="info">اطلاع</option>
            <option value="warn">هشدار</option>
            <option value="promo">پرومو</option>
          </select>
        </label>
        <div className="sm:col-span-2">
          <Button type="submit" disabled={pending}>
            افزودن اعلان
          </Button>
        </div>
      </form>

      {items.length === 0 ? (
        <CmsEmptyState
          title="اعلانی نیست"
          description="بنر سراسری برای بازدیدکنندگان از اینجا مدیریت می‌شود."
        />
      ) : (
        <ul className="divide-y divide-ink/10 border border-ink/15">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm"
            >
              <div>
                <p className="font-medium text-ink">{item.title}</p>
                <p className="font-mono text-[10px] text-ink-soft" data-latin-nums="true">
                  {item.slug} · {item.tone} ·{" "}
                  {item.isActive ? "فعال" : "غیرفعال"}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={pending}
                  onClick={() => {
                    startTransition(async () => {
                      const result = await upsertWebsiteAnnouncementAction({
                        id: item.id,
                        slug: item.slug,
                        title: item.title,
                        body: item.body,
                        href: item.href,
                        ctaLabel: item.ctaLabel,
                        tone: (item.tone as "info" | "warn" | "promo") || "info",
                        isSticky: item.isSticky,
                        isActive: !item.isActive,
                        sortOrder: item.sortOrder,
                      });
                      if (!result.ok) {
                        toast(result.message, "error");
                        return;
                      }
                      toast(item.isActive ? "غیرفعال شد." : "فعال شد.");
                      router.refresh();
                    });
                  }}
                >
                  {item.isActive ? "غیرفعال" : "فعال"}
                </Button>
                <CmsConfirmButton
                  label="حذف"
                  confirmMessage={`حذف «${item.title}»؟`}
                  variant="danger"
                  onConfirm={async () => {
                    const result = await deleteWebsiteAnnouncementAction(
                      item.id,
                    );
                    if (!result.ok) {
                      toast(result.message, "error");
                      return;
                    }
                    toast("حذف شد.");
                    router.refresh();
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
