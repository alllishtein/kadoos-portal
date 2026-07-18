"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { useCmsToast } from "@/components/website-admin/cms-toast";
import {
  CmsConfirmButton,
  CmsEmptyState,
  CmsPagination,
} from "@/components/website-admin/cms-ui";
import {
  deleteWebsiteFormSubmissionAction,
  updateWebsiteFormSubmissionAction,
  upsertWebsiteFormAction,
} from "@/lib/actions/website";
import { csvRow } from "@/lib/utils/csv-stream";

export type SubmissionRow = {
  id: string;
  formId: string;
  formTitle: string;
  formSlug: string;
  status: "NEW" | "READ" | "ARCHIVED";
  createdAt: string;
  payload: Record<string, unknown>;
};

export function WebsiteFormsManager({
  forms,
  submissions,
  total,
  page,
  pageSize,
  statusFilter,
  formIdFilter,
}: {
  forms: { id: string; title: string; slug: string; kind: string; isActive: boolean }[];
  submissions: SubmissionRow[];
  total: number;
  page: number;
  pageSize: number;
  statusFilter?: string;
  formIdFilter?: string;
}) {
  const router = useRouter();
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();
  const [selected, setSelected] = useState<SubmissionRow | null>(null);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const csv = useMemo(() => {
    const header = csvRow([
      "id",
      "form",
      "status",
      "createdAt",
      "payload",
    ]);
    const rows = submissions
      .map((item) =>
        csvRow([
          item.id,
          item.formSlug,
          item.status,
          item.createdAt,
          JSON.stringify(item.payload),
        ]),
      )
      .join("");
    return `\uFEFF${header}${rows}`;
  }, [submissions]);

  return (
    <div className="flex flex-col gap-6">
      <section className="grid gap-3 md:grid-cols-2">
        {forms.map((form) => (
          <article key={form.id} className="border border-ink/15 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-medium text-ink">{form.title}</p>
                <p className="mt-1 font-mono text-xs text-ink-soft" data-latin-nums="true">
                  {form.kind} · /{form.slug} · {form.isActive ? "فعال" : "غیرفعال"}
                </p>
              </div>
              <button
                type="button"
                className="text-sm text-blueprint underline-offset-2 hover:underline"
                disabled={pending}
                onClick={() =>
                  startTransition(async () => {
                    const result = await upsertWebsiteFormAction({
                      id: form.id,
                      kind: form.kind as
                        | "CONTACT"
                        | "NEWSLETTER"
                        | "INQUIRY"
                        | "CUSTOM",
                      slug: form.slug,
                      title: form.title,
                      fields: [],
                      isActive: !form.isActive,
                    });
                    if (!result.ok) {
                      toast(result.message, "error");
                      return;
                    }
                    toast(form.isActive ? "فرم غیرفعال شد." : "فرم فعال شد.");
                    router.refresh();
                  })
                }
              >
                {form.isActive ? "غیرفعال کردن" : "فعال کردن"}
              </button>
            </div>
          </article>
        ))}
        {forms.length === 0 ? (
          <CmsEmptyState title="فرمی تعریف نشده است" />
        ) : null}
      </section>

      <form
        className="grid gap-3 border border-ink/15 p-4 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          startTransition(async () => {
            const result = await upsertWebsiteFormAction({
              kind: String(form.get("kind") ?? "CUSTOM"),
              slug: String(form.get("slug") ?? "").trim(),
              title: String(form.get("title") ?? "").trim(),
              description: String(form.get("description") ?? "").trim() || null,
              fields: [],
              isActive: form.get("isActive") === "on",
            });
            if (!result.ok) {
              toast(result.message, "error");
              return;
            }
            toast("فرم ذخیره شد.");
            event.currentTarget.reset();
            router.refresh();
          });
        }}
      >
        <h2 className="sm:col-span-2 text-sm font-semibold text-ink">
          ایجاد / به‌روزرسانی فرم
        </h2>
        <label className="flex flex-col gap-1 text-sm">
          عنوان
          <input name="title" required className="h-11 border border-ink/25 px-3" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          اسلاگ
          <input
            name="slug"
            required
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            dir="ltr"
            className="h-11 border border-ink/25 px-3"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          نوع
          <select name="kind" className="h-11 border border-ink/25 px-3" defaultValue="CUSTOM">
            <option value="CONTACT">CONTACT</option>
            <option value="INQUIRY">INQUIRY</option>
            <option value="NEWSLETTER">NEWSLETTER</option>
            <option value="CUSTOM">CUSTOM</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          توضیح
          <input name="description" className="h-11 border border-ink/25 px-3" />
        </label>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" name="isActive" defaultChecked />
          فعال
        </label>
        <div className="sm:col-span-2">
          <Button type="submit" loading={pending} size="sm">
            ذخیره فرم
          </Button>
        </div>
      </form>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-ink">ارسال‌های فرم</h2>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              const blob = new Blob([csv], {
                type: "text/csv;charset=utf-8",
              });
              const url = URL.createObjectURL(blob);
              const anchor = document.createElement("a");
              anchor.href = url;
              anchor.download = "website-form-submissions.csv";
              anchor.click();
              URL.revokeObjectURL(url);
              toast("CSV دانلود شد.");
            }}
          >
            خروجی CSV
          </Button>
        </div>

        <form
          method="get"
          className="flex flex-wrap items-end gap-3 border border-ink/15 bg-paper-dim/30 p-3"
        >
          <label className="flex flex-col gap-1 text-sm">
            فرم
            <select
              name="formId"
              defaultValue={formIdFilter ?? ""}
              className="h-11 border border-ink/25 bg-paper px-3"
            >
              <option value="">همه</option>
              {forms.map((form) => (
                <option key={form.id} value={form.id}>
                  {form.title}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            وضعیت
            <select
              name="status"
              defaultValue={statusFilter ?? ""}
              className="h-11 border border-ink/25 bg-paper px-3"
            >
              <option value="">همه</option>
              <option value="NEW">جدید</option>
              <option value="READ">خوانده‌شده</option>
              <option value="ARCHIVED">بایگانی</option>
            </select>
          </label>
          <Button type="submit" variant="secondary">
            فیلتر
          </Button>
        </form>

        {submissions.length === 0 ? (
          <CmsEmptyState title="ارسالی نیست" />
        ) : (
          <div className="overflow-x-auto border border-ink/15">
            <table className="min-w-full text-sm">
              <thead className="bg-paper-dim text-start">
                <tr>
                  <th className="px-3 py-2 font-medium">فرم</th>
                  <th className="px-3 py-2 font-medium">وضعیت</th>
                  <th className="px-3 py-2 font-medium">زمان</th>
                  <th className="px-3 py-2 font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((item) => (
                  <tr key={item.id} className="border-t border-ink/10">
                    <td className="px-3 py-2">{item.formTitle}</td>
                    <td className="px-3 py-2">{item.status}</td>
                    <td
                      className="px-3 py-2 font-mono text-xs"
                      data-latin-nums="true"
                    >
                      {new Date(item.createdAt).toLocaleString("fa-IR")}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="text-blueprint underline-offset-2 hover:underline"
                          onClick={() => {
                            setSelected(item);
                            if (item.status === "NEW") {
                              startTransition(async () => {
                                await updateWebsiteFormSubmissionAction({
                                  id: item.id,
                                  status: "READ",
                                });
                                router.refresh();
                              });
                            }
                          }}
                        >
                          مشاهده
                        </button>
                        <button
                          type="button"
                          disabled={pending}
                          className="text-ink-soft underline-offset-2 hover:underline disabled:opacity-50"
                          onClick={() =>
                            startTransition(async () => {
                              const result =
                                await updateWebsiteFormSubmissionAction({
                                  id: item.id,
                                  status: "ARCHIVED",
                                });
                              if (!result.ok) {
                                toast(result.message, "error");
                                return;
                              }
                              toast("بایگانی شد.");
                              router.refresh();
                            })
                          }
                        >
                          بایگانی
                        </button>
                        <CmsConfirmButton
                          label="حذف"
                          variant="danger"
                          confirmMessage="این ارسال حذف نرم می‌شود."
                          onConfirm={async () => {
                            const result =
                              await deleteWebsiteFormSubmissionAction(item.id);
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

        <CmsPagination
          page={page}
          totalPages={totalPages}
          basePath="/admin/website/forms"
          query={{ status: statusFilter, formId: formIdFilter }}
        />
      </section>

      {selected ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[80vh] w-full max-w-lg overflow-auto border border-ink/20 bg-paper p-4">
            <h3 className="text-base font-semibold text-ink">
              {selected.formTitle}
            </h3>
            <pre
              className="mt-3 overflow-x-auto bg-paper-dim p-3 font-mono text-xs"
              dir="ltr"
            >
              {JSON.stringify(selected.payload, null, 2)}
            </pre>
            <Button
              type="button"
              className="mt-4"
              variant="secondary"
              onClick={() => setSelected(null)}
            >
              بستن
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
