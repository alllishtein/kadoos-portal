"use client";

import { useState, useTransition } from "react";

import { Alert } from "@/components/ui/alert";
import { setSiteFeatureAction } from "@/lib/actions/site-features";
import type { SiteFeatureKey } from "@/lib/constants/site-features";

type FeatureRow = {
  key: SiteFeatureKey;
  labelFa: string;
  enabled: boolean;
};

type Props = {
  initialFeatures: FeatureRow[];
};

export function SiteFeaturesAdmin({ initialFeatures }: Props) {
  const [features, setFeatures] = useState(initialFeatures);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function toggle(key: SiteFeatureKey, enabled: boolean) {
    setError(undefined);
    startTransition(async () => {
      const result = await setSiteFeatureAction(key, enabled);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setFeatures(
        result.data.map((row) => ({
          key: row.key,
          labelFa: row.labelFa,
          enabled: row.enabled,
        })),
      );
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {error ? <Alert tone="error">{error}</Alert> : null}
      <ul className="divide-y divide-ink/15 border border-ink/20">
        {features.map((feature) => (
          <li
            key={feature.key}
            className="flex items-center justify-between gap-4 px-4 py-3"
          >
            <div>
              <p className="text-sm font-medium text-ink">{feature.labelFa}</p>
              <p className="font-mono text-[10px] text-ink-soft">{feature.key}</p>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="size-4"
                checked={feature.enabled}
                disabled={pending}
                onChange={(event) => toggle(feature.key, event.target.checked)}
              />
              {feature.enabled ? "فعال" : "غیرفعال"}
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
