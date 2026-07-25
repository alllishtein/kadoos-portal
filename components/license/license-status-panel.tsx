import { Badge } from "@/components/ui/badge";
import {
  licensedModuleLabelFa,
} from "@/lib/constants/licensed-modules";
import type { LicenseSnapshot } from "@/lib/services/licensing";
import { formatPersianDate } from "@/lib/utils/persian-date";

type Props = {
  snapshot: LicenseSnapshot;
};

export function LicenseStatusPanel({ snapshot }: Props) {
  const expiresLabel = snapshot.expiresAt
    ? formatPersianDate(snapshot.expiresAt)
    : "بدون انقضا";
  const lastVerifiedLabel = snapshot.lastVerifiedAt
    ? formatPersianDate(snapshot.lastVerifiedAt)
    : "—";

  return (
    <section className="border border-ink/20 p-4">
      <h2 className="mb-4 text-sm font-semibold text-ink">وضعیت فعلی</h2>
      {!snapshot.active ? (
        <p className="text-sm text-ink-soft">
          مجوز فعالی ثبت نشده است. اولین کلید را در بخش زیر اعمال کنید.
        </p>
      ) : (
        <dl className="grid gap-4 md:grid-cols-2">
          <div>
            <dt className="text-xs text-ink-soft">مشتری</dt>
            <dd className="mt-1 text-sm font-medium text-ink">
              {snapshot.customerLabel ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-soft">سطح (tier)</dt>
            <dd className="mt-1 text-sm font-medium text-ink">
              {snapshot.tier ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-soft">شناسه کلید (keyId)</dt>
            <dd className="mt-1 font-mono text-sm text-ink" dir="ltr">
              {snapshot.keyId ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-soft">انقضا</dt>
            <dd className="mt-1 text-sm text-ink">{expiresLabel}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-soft">آخرین تأیید</dt>
            <dd className="mt-1 text-sm text-ink">{lastVerifiedLabel}</dd>
          </div>
          <div className="md:col-span-2">
            <dt className="mb-2 text-xs text-ink-soft">ماژول‌های فعال</dt>
            <dd>
              <ul className="flex flex-wrap gap-2">
                {snapshot.modules.map((module) => (
                  <li key={module}>
                    <Badge>{licensedModuleLabelFa(module)}</Badge>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      )}
    </section>
  );
}
