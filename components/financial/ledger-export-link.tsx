import Link from "next/link";

const EXPORT_PATH = "/api/admin/financial/reports/export/transactions";

const LEDGER_EXPORT_KEYS = [
  "q",
  "type",
  "paymentMethod",
  "incomeCategory",
  "expenseCategory",
  "companyId",
  "projectId",
  "createdFrom",
  "createdTo",
  "checkDueFrom",
  "checkDueTo",
  "includeVoided",
] as const;

type Props = {
  values: Record<string, string | undefined>;
};

/** Direct CSV export from ledger list filters (Finance P2 optional debt). */
export function LedgerExportLink({ values }: Props) {
  const query = new URLSearchParams();
  for (const key of LEDGER_EXPORT_KEYS) {
    const value = values[key];
    if (value) query.set(key, value);
  }
  const suffix = query.size > 0 ? `?${query.toString()}` : "";

  return (
    <Link
      href={`${EXPORT_PATH}${suffix}`}
      prefetch={false}
      className="border border-blueprint px-3 py-2 text-sm text-blueprint hover:bg-paper-dim"
    >
      خروجی CSV
    </Link>
  );
}
