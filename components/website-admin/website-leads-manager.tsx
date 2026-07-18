"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCmsToast } from "@/components/website-admin/cms-toast";
import { CmsStatusBadge } from "@/components/website-admin/cms-ui";
import {
  createWebsiteLeadAction,
  updateWebsiteLeadAction,
} from "@/lib/actions/website";

export type LeadRow = {
  id: string;
  status: string;
  source: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  company: string | null;
  message: string | null;
  ticketId: string | null;
  campaign: { id: string; slug: string; title: string } | null;
  createdAt: string;
};

const STATUSES = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "PROPOSAL",
  "WON",
  "LOST",
  "SPAM",
] as const;

export function WebsiteLeadsManager({
  leads,
  total,
}: {
  leads: LeadRow[];
  total: number;
}) {
  const router = useRouter();
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();
  const [creating, setCreating] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-ink-soft" data-latin-nums="true">
          {total} سرنخ
        </p>
        <Button type="button" onClick={() => setCreating((v) => !v)}>
          {creating ? "بستن" : "سرنخ دستی"}
        </Button>
      </div>

      {creating ? (
        <form
          className="grid gap-3 border border-ink/20 p-4 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            startTransition(async () => {
              const result = await createWebsiteLeadAction({
                source: "MANUAL",
                status: "NEW",
                name: String(form.get("name") ?? ""),
                email: String(form.get("email") ?? ""),
                phone: String(form.get("phone") ?? ""),
                company: String(form.get("company") ?? ""),
                message: String(form.get("message") ?? ""),
              });
              if (!result.ok) {
                toast(result.message, "error");
                return;
              }
              toast("سرنخ ایجاد شد.");
              setCreating(false);
              router.refresh();
            });
          }}
        >
          <Input name="name" placeholder="نام" />
          <Input name="email" placeholder="ایمیل" dir="ltr" />
          <Input name="phone" placeholder="تلفن" dir="ltr" />
          <Input name="company" placeholder="شرکت" />
          <textarea
            name="message"
            rows={2}
            placeholder="یادداشت"
            className="sm:col-span-2 border border-ink/25 bg-paper px-3 py-2"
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
              <th className="px-3 py-2">نام</th>
              <th className="px-3 py-2">منبع</th>
              <th className="px-3 py-2">وضعیت</th>
              <th className="px-3 py-2">کمپین</th>
              <th className="px-3 py-2">تماس</th>
              <th className="px-3 py-2">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead.id} className="border-t border-ink/10 align-top">
                <td className="px-3 py-2">
                  <p className="font-medium">{lead.name ?? "—"}</p>
                  <p className="text-xs text-ink-soft">{lead.company}</p>
                </td>
                <td className="px-3 py-2 font-mono text-xs" data-latin-nums="true">
                  {lead.source}
                </td>
                <td className="px-3 py-2">
                  <CmsStatusBadge status={lead.status as never} />
                </td>
                <td className="px-3 py-2 text-xs">{lead.campaign?.title ?? "—"}</td>
                <td className="px-3 py-2 text-xs" dir="ltr">
                  {lead.email ?? lead.phone ?? "—"}
                </td>
                <td className="px-3 py-2">
                  <select
                    className="h-9 border border-ink/25 bg-paper px-2 text-xs"
                    defaultValue={lead.status}
                    disabled={pending}
                    onChange={(event) => {
                      const status = event.target.value;
                      startTransition(async () => {
                        const result = await updateWebsiteLeadAction({
                          id: lead.id,
                          status,
                        });
                        if (!result.ok) {
                          toast(result.message, "error");
                          return;
                        }
                        toast("وضعیت به‌روز شد.");
                        router.refresh();
                      });
                    }}
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
            {leads.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-ink-soft">
                  سرنخی ثبت نشده است.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
