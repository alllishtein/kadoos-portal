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
  deleteWebsiteRedirectAction,
  upsertWebsiteRedirectAction,
} from "@/lib/actions/website";

export type RedirectRow = {
  id: string;
  fromPath: string;
  toPath: string;
  statusCode: number;
  isActive: boolean;
};

function isValidPath(path: string) {
  return path.startsWith("/") && !path.includes(" ");
}

export function WebsiteRedirectsManager({
  redirects,
}: {
  redirects: RedirectRow[];
}) {
  const router = useRouter();
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<RedirectRow | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <form
        className="grid gap-3 border border-ink/15 p-3 sm:grid-cols-2 lg:grid-cols-4"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const fromPath = String(form.get("fromPath") ?? "").trim();
          const toPath = String(form.get("toPath") ?? "").trim();
          if (!isValidPath(fromPath) || !isValidPath(toPath)) {
            toast("مسیر باید با / شروع شود و فاصله نداشته باشد.", "error");
            return;
          }
          startTransition(async () => {
            const result = await upsertWebsiteRedirectAction({
              id: editing?.id,
              fromPath,
              toPath,
              statusCode: Number(form.get("statusCode") ?? 301),
              isActive: form.get("isActive") === "on",
            });
            if (!result.ok) {
              toast(result.message, "error");
              return;
            }
            toast(editing ? "ریدایرکت به‌روز شد." : "ریدایرکت ایجاد شد.");
            setEditing(null);
            event.currentTarget.reset();
            router.refresh();
          });
        }}
      >
        <h3 className="sm:col-span-2 lg:col-span-4 text-sm font-semibold">
          {editing ? "ویرایش ریدایرکت" : "ریدایرکت جدید"}
        </h3>
        <label className="flex flex-col gap-1 text-sm">
          از
          <Input
            name="fromPath"
            required
            dir="ltr"
            defaultValue={editing?.fromPath}
            key={editing?.id ?? "new-from"}
            placeholder="/old-path"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          به
          <Input
            name="toPath"
            required
            dir="ltr"
            defaultValue={editing?.toPath}
            key={editing?.id ?? "new-to"}
            placeholder="/new-path"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          کد وضعیت
          <select
            name="statusCode"
            defaultValue={editing?.statusCode ?? 301}
            key={editing?.id ?? "new-code"}
            className="h-11 border border-ink/25 bg-paper px-3"
          >
            <option value={301}>301</option>
            <option value={302}>302</option>
            <option value={307}>307</option>
            <option value={308}>308</option>
          </select>
        </label>
        <label className="flex items-center gap-2 self-end text-sm">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={editing?.isActive ?? true}
            key={editing?.id ?? "new-active"}
          />
          فعال
        </label>
        <div className="sm:col-span-2 lg:col-span-4 flex gap-2">
          <Button type="submit" loading={pending}>
            ذخیره
          </Button>
          {editing ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => setEditing(null)}
            >
              انصراف
            </Button>
          ) : null}
        </div>
      </form>

      {redirects.length === 0 ? (
        <CmsEmptyState title="ریدایرکتی ثبت نشده است" />
      ) : (
        <div className="overflow-x-auto border border-ink/15">
          <table className="min-w-full text-sm">
            <thead className="bg-paper-dim text-start">
              <tr>
                <th className="px-3 py-2 font-medium">از</th>
                <th className="px-3 py-2 font-medium">به</th>
                <th className="px-3 py-2 font-medium">کد</th>
                <th className="px-3 py-2 font-medium">فعال</th>
                <th className="px-3 py-2 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {redirects.map((item) => (
                <tr key={item.id} className="border-t border-ink/10">
                  <td className="px-3 py-2 font-mono text-xs" dir="ltr">
                    {item.fromPath}
                  </td>
                  <td className="px-3 py-2 font-mono text-xs" dir="ltr">
                    {item.toPath}
                  </td>
                  <td className="px-3 py-2" data-latin-nums="true">
                    {item.statusCode}
                  </td>
                  <td className="px-3 py-2">{item.isActive ? "بله" : "خیر"}</td>
                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="text-blueprint underline-offset-2 hover:underline"
                        onClick={() => setEditing(item)}
                      >
                        ویرایش
                      </button>
                      <CmsConfirmButton
                        label="حذف"
                        variant="danger"
                        confirmMessage="این ریدایرکت حذف نرم می‌شود."
                        onConfirm={async () => {
                          const result = await deleteWebsiteRedirectAction(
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
