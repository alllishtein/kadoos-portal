"use client";

import { useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { useCmsToast } from "@/components/website-admin/cms-toast";
import {
  CmsConfirmButton,
  CmsEmptyState,
  CmsPagination,
} from "@/components/website-admin/cms-ui";
import {
  deleteWebsiteNewsletterSubscriberAction,
  updateWebsiteNewsletterSubscriberAction,
} from "@/lib/actions/website";
import { csvRow } from "@/lib/utils/csv-stream";

export type NewsletterRow = {
  id: string;
  email: string;
  name: string | null;
  isActive: boolean;
  source: string | null;
  createdAt: string;
};

export function WebsiteNewsletterManager({
  items,
  total,
  page,
  pageSize,
}: {
  items: NewsletterRow[];
  total: number;
  page: number;
  pageSize: number;
}) {
  const router = useRouter();
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const csv = useMemo(() => {
    const header = csvRow(["id", "email", "name", "isActive", "source", "createdAt"]);
    const rows = items
      .map((item) =>
        csvRow([
          item.id,
          item.email,
          item.name ?? "",
          String(item.isActive),
          item.source ?? "",
          item.createdAt,
        ]),
      )
      .join("");
    return `\uFEFF${header}${rows}`;
  }, [items]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => {
            const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "newsletter-subscribers.csv";
            a.click();
            URL.revokeObjectURL(url);
          }}
        >
          خروجی CSV
        </Button>
      </div>

      {items.length === 0 ? (
        <CmsEmptyState title="مشترکی ثبت نشده" />
      ) : (
        <div className="overflow-x-auto border border-ink/15">
          <table className="min-w-full text-sm">
            <thead className="bg-paper-dim text-start">
              <tr>
                <th className="px-3 py-2">ایمیل</th>
                <th className="px-3 py-2">نام</th>
                <th className="px-3 py-2">وضعیت</th>
                <th className="px-3 py-2">منبع</th>
                <th className="px-3 py-2">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-t border-ink/10">
                  <td className="px-3 py-2 font-mono text-xs" dir="ltr">
                    {item.email}
                  </td>
                  <td className="px-3 py-2">{item.name ?? "—"}</td>
                  <td className="px-3 py-2">
                    {item.isActive ? "فعال" : "غیرفعال"}
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">{item.source ?? "—"}</td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="text-blueprint underline-offset-2 hover:underline"
                        disabled={pending}
                        onClick={() =>
                          startTransition(async () => {
                            const result =
                              await updateWebsiteNewsletterSubscriberAction({
                                id: item.id,
                                isActive: !item.isActive,
                              });
                            if (!result.ok) {
                              toast(result.message, "error");
                              return;
                            }
                            router.refresh();
                          })
                        }
                      >
                        {item.isActive ? "غیرفعال" : "فعال"}
                      </button>
                      <CmsConfirmButton
                        label="حذف"
                        confirmMessage="این مشترک حذف شود؟"
                        confirmLabel="تأیید حذف"
                        onConfirm={() =>
                          startTransition(async () => {
                            const result =
                              await deleteWebsiteNewsletterSubscriberAction(
                                item.id,
                              );
                            if (!result.ok) {
                              toast(result.message, "error");
                              return;
                            }
                            toast("حذف شد.");
                            router.refresh();
                          })
                        }
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <CmsPagination
        page={page}
        totalPages={totalPages}
        basePath="/admin/website/newsletter"
      />
    </div>
  );
}
