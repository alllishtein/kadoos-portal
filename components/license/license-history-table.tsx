import { Alert } from "@/components/ui/alert";
import { licenseStatusLabelFa } from "@/lib/constants/licensed-modules";
import type { LicenseHistoryItem } from "@/lib/services/licensing/queries";

type Props = {
  items: LicenseHistoryItem[];
};

function formatAppliedAt(iso: string): string {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Tehran",
  }).format(new Date(iso));
}

function appliedByLabel(row: LicenseHistoryItem): string {
  return row.appliedBy.name?.trim() || row.appliedBy.mobile;
}

export function LicenseHistoryTable({ items }: Props) {
  if (items.length === 0) {
    return (
      <Alert tone="info" title="سابقه‌ای نیست">
        هنوز هیچ مجوزی اعمال نشده است.
      </Alert>
    );
  }

  return (
    <section className="border border-ink/20">
      <div className="border-b border-ink/15 px-4 py-3">
        <h2 className="text-sm font-semibold text-ink">سابقه اعمال</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-ink/15 bg-paper-dim/60 text-start text-xs text-ink-soft">
              <th className="px-4 py-2 font-normal">زمان اعمال</th>
              <th className="px-4 py-2 font-normal">اعمال‌کننده</th>
              <th className="px-4 py-2 font-normal">وضعیت</th>
              <th className="px-4 py-2 font-normal">تعداد ماژول</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row) => (
              <tr key={row.id} className="border-b border-ink/10">
                <td className="px-4 py-3 whitespace-nowrap">
                  {formatAppliedAt(row.appliedAt)}
                </td>
                <td className="px-4 py-3">{appliedByLabel(row)}</td>
                <td className="px-4 py-3">
                  {licenseStatusLabelFa(row.status)}
                </td>
                <td className="px-4 py-3 font-mono" data-latin-nums="true">
                  {row.moduleCount.toLocaleString("fa-IR")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
