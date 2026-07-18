"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { useCmsToast } from "@/components/website-admin/cms-toast";
import { upsertWebsiteSettingAction } from "@/lib/actions/website";

type WebsiteMaintenanceToggleProps = {
  initialEnabled: boolean;
  initialMessage: string;
};

/**
 * CMS toggle for soft maintenance mode (WebsiteSetting.maintenanceMode).
 */
export function WebsiteMaintenanceToggle({
  initialEnabled,
  initialMessage,
}: WebsiteMaintenanceToggleProps) {
  const router = useRouter();
  const { toast } = useCmsToast();
  const [enabled, setEnabled] = useState(initialEnabled);
  const [message, setMessage] = useState(initialMessage);
  const [pending, startTransition] = useTransition();

  return (
    <section className="border border-ink/20 p-4">
      <h2 className="mb-2 text-sm font-semibold text-ink">حالت نگهداری</h2>
      <p className="mb-4 text-sm text-ink-soft">
        وقتی فعال باشد، بازدیدکنندگان عمومی صفحه نگهداری می‌بینند. مدیران CMS
        همچنان به سایت دسترسی دارند. برای قطع سخت از متغیر{" "}
        <code className="font-mono text-xs" data-latin-nums="true">
          WEBSITE_MAINTENANCE_MODE
        </code>{" "}
        استفاده کنید.
      </p>
      <label className="mb-3 flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(event) => setEnabled(event.target.checked)}
        />
        فعال‌سازی حالت نگهداری
      </label>
      <label className="mb-4 flex flex-col gap-1 text-sm">
        پیام
        <textarea
          rows={3}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          className="border border-ink/25 bg-paper px-3 py-2"
        />
      </label>
      <Button
        type="button"
        loading={pending}
        onClick={() => {
          startTransition(async () => {
            const result = await upsertWebsiteSettingAction({
              key: "maintenanceMode",
              value: { enabled, message },
            });
            if (!result.ok) {
              toast(result.message, "error");
              return;
            }
            toast(enabled ? "حالت نگهداری فعال شد." : "حالت نگهداری خاموش شد.");
            router.refresh();
          });
        }}
      >
        ذخیره حالت نگهداری
      </Button>
    </section>
  );
}
