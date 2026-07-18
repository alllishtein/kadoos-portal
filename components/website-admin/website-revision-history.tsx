"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { useCmsToast } from "@/components/website-admin/cms-toast";
import { CmsConfirmButton } from "@/components/website-admin/cms-ui";
import { restoreWebsiteRevisionAction } from "@/lib/actions/website";

type RevisionRow = {
  id: string;
  note: string | null;
  createdAt: string;
  snapshotKeys: string[];
};

type WebsiteRevisionHistoryProps = {
  postId?: string;
  pageId?: string;
};

/**
 * Lightweight revision list + restore for CMS editors.
 * Loads on user open (details) to avoid effect-driven setState.
 */
export function WebsiteRevisionHistory({
  postId,
  pageId,
}: WebsiteRevisionHistoryProps) {
  const router = useRouter();
  const { toast } = useCmsToast();
  const [items, setItems] = useState<RevisionRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadedOnce, setLoadedOnce] = useState(false);
  const [pending, startTransition] = useTransition();

  const load = useCallback(async () => {
    if (!postId && !pageId) return;
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (postId) qs.set("postId", postId);
      if (pageId) qs.set("pageId", pageId);
      qs.set("take", "15");
      const res = await fetch(`/api/admin/website/revisions?${qs.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        toast("بارگذاری تاریخچه ناموفق بود.", "error");
        return;
      }
      const data = (await res.json()) as { revisions: RevisionRow[] };
      setItems(data.revisions ?? []);
      setLoadedOnce(true);
    } finally {
      setLoading(false);
    }
  }, [pageId, postId, toast]);

  if (!postId && !pageId) return null;

  return (
    <details
      className="border border-ink/15 p-3"
      onToggle={(event) => {
        if (event.currentTarget.open && !loadedOnce && !loading) {
          void load();
        }
      }}
    >
      <summary className="cursor-pointer text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line">
        تاریخچه نسخه‌ها
      </summary>
      <div className="mt-3 flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          loading={loading || pending}
          onClick={() => void load()}
        >
          بروزرسانی
        </Button>
      </div>
      {!loadedOnce && !loading ? (
        <p className="mt-2 text-sm text-ink-soft">
          برای مشاهده تاریخچه این بخش را باز کنید یا بروزرسانی را بزنید.
        </p>
      ) : null}
      {loadedOnce && items.length === 0 ? (
        <p className="mt-2 text-sm text-ink-soft">نسخه‌ای ثبت نشده است.</p>
      ) : null}
      {items.length > 0 ? (
        <ul className="mt-2 space-y-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-2 border border-ink/10 px-3 py-2 text-sm"
            >
              <div>
                <p
                  className="font-mono text-xs text-ink-soft"
                  data-latin-nums="true"
                >
                  {new Date(item.createdAt).toLocaleString("fa-IR")}
                </p>
                <p className="text-ink-soft">
                  {item.note ?? "snapshot"} · {item.snapshotKeys.join(", ")}
                </p>
              </div>
              <CmsConfirmButton
                label="بازیابی"
                variant="secondary"
                confirmMessage="این نسخه روی محتوای فعلی بازنویسی می‌شود. ادامه می‌دهید؟"
                onConfirm={async () => {
                  startTransition(async () => {
                    const result = await restoreWebsiteRevisionAction(item.id);
                    if (!result.ok) {
                      toast(result.message, "error");
                      return;
                    }
                    toast("نسخه بازیابی شد.");
                    await load();
                    router.refresh();
                  });
                }}
              />
            </li>
          ))}
        </ul>
      ) : null}
    </details>
  );
}
