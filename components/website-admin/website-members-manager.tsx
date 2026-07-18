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
  deleteWebsiteCmsMembershipAction,
  upsertWebsiteCmsMembershipAction,
} from "@/lib/actions/website";

export type MembershipRow = {
  id: string;
  userId: string;
  role: string;
  isActive: boolean;
};

const ROLES = [
  "VIEWER",
  "EDITOR",
  "REVIEWER",
  "PUBLISHER",
  "WEBSITE_ADMIN",
] as const;

export function WebsiteMembersManager({
  memberships,
}: {
  memberships: MembershipRow[];
}) {
  const router = useRouter();
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState<(typeof ROLES)[number]>("EDITOR");

  return (
    <div className="flex flex-col gap-4">
      <form
        className="grid gap-3 border border-ink/15 bg-paper-dim/30 p-3 sm:grid-cols-3"
        onSubmit={(event) => {
          event.preventDefault();
          startTransition(async () => {
            const result = await upsertWebsiteCmsMembershipAction({
              userId: userId.trim(),
              role,
              isActive: true,
            });
            if (!result.ok) {
              toast(result.message, "error");
              return;
            }
            toast("عضویت CMS ذخیره شد.");
            setUserId("");
            router.refresh();
          });
        }}
      >
        <label className="flex flex-col gap-1 text-sm sm:col-span-2">
          شناسه کاربر (User.id)
          <Input
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="cuid کاربر"
            required
            data-latin-nums="true"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          نقش وب‌سایت
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as (typeof ROLES)[number])}
            className="h-11 border border-ink/25 bg-paper px-3"
          >
            {ROLES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <div className="sm:col-span-3">
          <Button type="submit" disabled={pending}>
            افزودن / به‌روزرسانی عضویت
          </Button>
        </div>
      </form>

      {memberships.length === 0 ? (
        <CmsEmptyState title="عضوی تعریف نشده" description="SUPER_ADMIN همیشه دسترسی کامل دارد." />
      ) : (
        <ul className="divide-y divide-ink/10 border border-ink/15">
          {memberships.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm"
            >
              <div>
                <span className="font-mono text-xs" data-latin-nums="true">
                  {item.userId}
                </span>
                <span className="ms-2 border border-ink/20 px-1.5 text-[10px]">
                  {item.role}
                </span>
                {!item.isActive ? (
                  <span className="ms-2 text-ink-soft">غیرفعال</span>
                ) : null}
              </div>
              <CmsConfirmButton
                label="حذف"
                confirmMessage="این عضویت حذف شود؟"
                confirmLabel="حذف"
                variant="danger"
                disabled={pending}
                onConfirm={() => {
                  startTransition(async () => {
                    const result = await deleteWebsiteCmsMembershipAction(item.id);
                    if (!result.ok) {
                      toast(result.message, "error");
                      return;
                    }
                    toast("عضویت حذف شد.");
                    router.refresh();
                  });
                }}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
