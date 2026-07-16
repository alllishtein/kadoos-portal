"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { updatePreferencesAction } from "@/lib/actions/notifications";
import {
  NOTIFICATION_CATEGORY_LABELS_FA,
  NOTIFICATION_CHANNEL_LABELS_FA,
  PREFERENCE_CATEGORIES,
  PREFERENCE_CHANNELS,
} from "@/lib/constants/notifications";
import type { PreferenceMatrixCell } from "@/lib/services/notifications/preferences";

type Props = {
  initial: PreferenceMatrixCell[];
};

export function PreferencesForm({ initial }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [cells, setCells] = useState(initial);
  const [message, setMessage] = useState<string | null>(null);

  function toggle(category: string, channel: string) {
    setCells((prev) =>
      prev.map((c) =>
        c.category === category && c.channel === channel
          ? { ...c, enabled: !c.enabled, overridden: true }
          : c,
      ),
    );
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        setMessage(null);
        startTransition(async () => {
          const result = await updatePreferencesAction({
            items: cells.map((c) => ({
              category: c.category,
              channel: c.channel,
              enabled: c.enabled,
            })),
          });
          if (!result.ok) {
            setMessage(result.message);
            return;
          }
          setMessage("ذخیره شد.");
          router.refresh();
        });
      }}
    >
      <div className="overflow-x-auto border border-ink/20">
        <table className="w-full min-w-[32rem] text-sm">
          <thead>
            <tr className="border-b border-ink/15 bg-paper-dim/50 text-start">
              <th className="px-3 py-2 font-medium text-ink">دسته</th>
              {PREFERENCE_CHANNELS.map((ch) => (
                <th key={ch} className="px-3 py-2 font-medium text-ink">
                  {NOTIFICATION_CHANNEL_LABELS_FA[ch]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PREFERENCE_CATEGORIES.map((category) => (
              <tr key={category} className="border-b border-ink/10">
                <td className="px-3 py-2 text-ink">
                  {NOTIFICATION_CATEGORY_LABELS_FA[category]}
                </td>
                {PREFERENCE_CHANNELS.map((channel) => {
                  const cell = cells.find(
                    (c) => c.category === category && c.channel === channel,
                  );
                  const enabled = cell?.enabled ?? true;
                  return (
                    <td key={channel} className="px-3 py-2">
                      <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={enabled}
                          onChange={() => toggle(category, channel)}
                          className="accent-blueprint"
                        />
                        <span className="text-xs text-ink-soft">
                          {enabled ? "فعال" : "خاموش"}
                        </span>
                      </label>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-ink-soft">
        نبود ردیف ذخیره‌شده به معنی فعال بودن کانال است. ذخیره، فقط override می‌نویسد.
      </p>
      {message ? <p className="text-sm text-ink">{message}</p> : null}
      <button
        type="submit"
        disabled={pending}
        className="self-start border border-blueprint bg-blueprint px-4 py-2 text-sm text-paper disabled:opacity-50"
      >
        ذخیره ترجیحات
      </button>
    </form>
  );
}
