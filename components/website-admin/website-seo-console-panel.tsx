"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { useCmsToast } from "@/components/website-admin/cms-toast";
import {
  resolveWebsiteSeoIssueAction,
  runWebsiteSeoScanAction,
} from "@/lib/actions/website";

export function WebsiteSeoConsolePanel({
  openIssues,
  notFound,
  byKind,
}: {
  openIssues: {
    id: string;
    kind: string;
    severity: string;
    path: string | null;
    message: string;
  }[];
  notFound: {
    id: string;
    path: string;
    hitCount: number;
    lastSeenAt: string;
  }[];
  byKind: Record<string, number>;
}) {
  const router = useRouter();
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2 text-sm">
          {Object.entries(byKind).map(([kind, count]) => (
            <span
              key={kind}
              className="border border-ink/15 px-2 py-1 font-mono text-xs"
              data-latin-nums="true"
            >
              {kind}: {count}
            </span>
          ))}
        </div>
        <Button
          type="button"
          loading={pending}
          onClick={() =>
            startTransition(async () => {
              const result = await runWebsiteSeoScanAction();
              if (!result.ok) {
                toast(result.message, "error");
                return;
              }
              toast("اسکن سئو انجام شد.");
              router.refresh();
            })
          }
        >
          اجرای اسکن
        </Button>
      </div>

      <section className="border border-ink/15 p-4">
        <h2 className="mb-3 text-sm font-semibold">هشدارهای باز</h2>
        <ul className="space-y-2">
          {openIssues.map((issue) => (
            <li
              key={issue.id}
              className="flex flex-wrap items-start justify-between gap-2 border border-ink/10 px-3 py-2 text-sm"
            >
              <div>
                <p className="font-mono text-xs text-ink-soft" data-latin-nums="true">
                  {issue.kind} · {issue.severity} · {issue.path ?? "—"}
                </p>
                <p>{issue.message}</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={pending}
                onClick={() =>
                  startTransition(async () => {
                    const result = await resolveWebsiteSeoIssueAction(issue.id);
                    if (!result.ok) {
                      toast(result.message, "error");
                      return;
                    }
                    toast("حل شد.");
                    router.refresh();
                  })
                }
              >
                حل شد
              </Button>
            </li>
          ))}
          {openIssues.length === 0 ? (
            <li className="text-sm text-ink-soft">هشدار بازی نیست.</li>
          ) : null}
        </ul>
      </section>

      <section className="border border-ink/15 p-4">
        <h2 className="mb-3 text-sm font-semibold">مانیتور ۴۰۴</h2>
        <ul className="space-y-2">
          {notFound.map((hit) => (
            <li
              key={hit.id}
              className="flex justify-between gap-2 border border-ink/10 px-3 py-2 font-mono text-xs"
              data-latin-nums="true"
            >
              <span>{hit.path}</span>
              <span>
                {hit.hitCount} · {new Date(hit.lastSeenAt).toLocaleString("fa-IR")}
              </span>
            </li>
          ))}
          {notFound.length === 0 ? (
            <li className="text-sm text-ink-soft">۴۰۴ ثبت‌شده‌ای نیست.</li>
          ) : null}
        </ul>
      </section>
    </div>
  );
}
