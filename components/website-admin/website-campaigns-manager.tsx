"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCmsToast } from "@/components/website-admin/cms-toast";
import {
  deleteWebsiteCampaignAction,
  upsertWebsiteCampaignAction,
} from "@/lib/actions/website";

export type CampaignRow = {
  id: string;
  slug: string;
  title: string;
  status: string;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  _count: { leads: number; pages: number };
  pages: { slug: string; title: string }[];
};

export function WebsiteCampaignsManager({
  campaigns,
}: {
  campaigns: CampaignRow[];
}) {
  const router = useRouter();
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();
  const [creating, setCreating] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button type="button" onClick={() => setCreating((v) => !v)}>
          {creating ? "بستن" : "کمپین جدید"}
        </Button>
      </div>

      {creating ? (
        <form
          className="grid gap-3 border border-ink/20 p-4 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            startTransition(async () => {
              const result = await upsertWebsiteCampaignAction({
                slug: String(form.get("slug") ?? "").trim(),
                title: String(form.get("title") ?? "").trim(),
                status: String(form.get("status") ?? "DRAFT"),
                utmSource: String(form.get("utmSource") ?? "").trim() || null,
                utmMedium: String(form.get("utmMedium") ?? "").trim() || null,
                utmCampaign:
                  String(form.get("utmCampaign") ?? "").trim() || null,
                description:
                  String(form.get("description") ?? "").trim() || null,
              });
              if (!result.ok) {
                toast(result.message, "error");
                return;
              }
              toast("کمپین ذخیره شد.");
              setCreating(false);
              router.refresh();
            });
          }}
        >
          <Input name="title" required placeholder="عنوان" />
          <Input name="slug" required placeholder="slug" dir="ltr" />
          <Input name="utmSource" placeholder="utm_source" dir="ltr" />
          <Input name="utmMedium" placeholder="utm_medium" dir="ltr" />
          <Input name="utmCampaign" placeholder="utm_campaign" dir="ltr" />
          <select name="status" className="h-11 border border-ink/25 bg-paper px-3">
            <option value="DRAFT">پیش‌نویس</option>
            <option value="ACTIVE">فعال</option>
            <option value="PAUSED">متوقف</option>
            <option value="ARCHIVED">بایگانی</option>
          </select>
          <textarea
            name="description"
            rows={2}
            className="sm:col-span-2 border border-ink/25 bg-paper px-3 py-2"
            placeholder="توضیح"
          />
          <Button type="submit" loading={pending} className="sm:col-span-2">
            ذخیره
          </Button>
        </form>
      ) : null}

      <div className="overflow-x-auto border border-ink/15">
        <table className="min-w-full text-sm">
          <thead className="bg-paper-dim text-start">
            <tr>
              <th className="px-3 py-2">عنوان</th>
              <th className="px-3 py-2">وضعیت</th>
              <th className="px-3 py-2">UTM</th>
              <th className="px-3 py-2">سرنخ / لندینگ</th>
              <th className="px-3 py-2">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {campaigns.map((campaign) => (
              <tr key={campaign.id} className="border-t border-ink/10">
                <td className="px-3 py-2">
                  <p className="font-medium">{campaign.title}</p>
                  <p className="font-mono text-xs text-ink-soft" data-latin-nums="true">
                    {campaign.slug}
                  </p>
                </td>
                <td className="px-3 py-2 font-mono text-xs">{campaign.status}</td>
                <td className="px-3 py-2 font-mono text-xs" dir="ltr">
                  {[campaign.utmSource, campaign.utmMedium, campaign.utmCampaign]
                    .filter(Boolean)
                    .join(" / ") || "—"}
                </td>
                <td className="px-3 py-2" data-latin-nums="true">
                  {campaign._count.leads} / {campaign._count.pages}
                </td>
                <td className="px-3 py-2">
                  <button
                    type="button"
                    className="text-sm text-ink-soft underline"
                    disabled={pending}
                    onClick={() =>
                      startTransition(async () => {
                        const result = await deleteWebsiteCampaignAction(
                          campaign.id,
                        );
                        if (!result.ok) {
                          toast(result.message, "error");
                          return;
                        }
                        toast("حذف شد.");
                        router.refresh();
                      })
                    }
                  >
                    حذف
                  </button>
                </td>
              </tr>
            ))}
            {campaigns.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-8 text-ink-soft">
                  کمپینی نیست.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
