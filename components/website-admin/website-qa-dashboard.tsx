"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { useCmsToast } from "@/components/website-admin/cms-toast";
import { runWebsiteQaScheduleAction } from "@/lib/actions/website";

export type QaDiagnostic = {
  id: string;
  severity: "info" | "warn" | "error";
  category: string;
  message: string;
  href?: string;
  count?: number;
};

export function WebsiteQaDashboardPanel({
  diagnostics,
  counts,
  generatedAt,
  scheduleDryRun,
}: {
  diagnostics: QaDiagnostic[];
  counts: Record<string, number>;
  generatedAt: string;
  scheduleDryRun?: {
    duePages: number;
    duePosts: number;
    expiredPages: number;
    expiredPosts: number;
  };
}) {
  const router = useRouter();
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-ink/15 bg-paper-dim/30 p-3">
        <p className="text-sm text-ink-soft" data-latin-nums="true">
          به‌روزرسانی: {new Date(generatedAt).toLocaleString("fa-IR")}
        </p>
        <Button
          type="button"
          disabled={pending}
          onClick={() => {
            startTransition(async () => {
              const result = await runWebsiteQaScheduleAction();
              if (!result.ok) {
                toast(result.message, "error");
                return;
              }
              toast("زمان‌بندی و انقضا پردازش شد.");
              router.refresh();
            });
          }}
        >
          اجرای انتشار زمان‌بندی / انقضا
        </Button>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["صفحات منتشر", counts.pagesPublished],
          ["در بازبینی", counts.pagesInReview],
          ["زمان‌بندی‌شده", counts.pagesScheduled],
          ["رسانه بدون alt", counts.mediaMissingAlt],
          ["فرم فعال", counts.formsActive],
          ["زبان فعال", counts.localesActive],
          ["اعضای CMS", counts.memberships],
          ["مسائل سئو", counts.openSeoIssues],
        ].map(([label, value]) => (
          <div
            key={String(label)}
            className="border border-ink/15 bg-paper px-3 py-2"
          >
            <p className="text-xs text-ink-soft">{label}</p>
            <p className="mt-1 text-xl font-semibold text-ink" data-latin-nums="true">
              {value}
            </p>
          </div>
        ))}
      </section>

      {scheduleDryRun ? (
        <section className="border border-ink/15 p-3 text-sm text-ink-soft">
          <p>
            آماده انتشار:{" "}
            <span data-latin-nums="true">
              {scheduleDryRun.duePages + scheduleDryRun.duePosts}
            </span>{" "}
            · منقضی منتشر:{" "}
            <span data-latin-nums="true">
              {scheduleDryRun.expiredPages + scheduleDryRun.expiredPosts}
            </span>
          </p>
        </section>
      ) : null}

      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold text-ink">تشخیص‌ها</h2>
        {diagnostics.length === 0 ? (
          <p className="border border-ink/10 bg-paper-dim/20 p-4 text-sm text-ink-soft">
            موردی برای هشدار یافت نشد.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {diagnostics.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 border border-ink/15 px-3 py-2 text-sm"
              >
                <div>
                  <span
                    className={
                      item.severity === "error"
                        ? "text-signal"
                        : item.severity === "warn"
                          ? "text-blueprint-deep"
                          : "text-ink-soft"
                    }
                  >
                    [{item.severity}]
                  </span>{" "}
                  <span className="text-ink">{item.message}</span>
                  <span className="ms-2 font-mono text-[10px] text-ink-soft">
                    {item.category}
                  </span>
                </div>
                {item.href ? (
                  <Link
                    href={item.href}
                    className="text-blueprint underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
                  >
                    مشاهده
                  </Link>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
