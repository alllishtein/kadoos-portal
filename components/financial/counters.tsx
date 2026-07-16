import type { FinanceCounters } from "@/lib/services/financial/queries";

function formatMoney(n: number) {
  return new Intl.NumberFormat("fa-IR").format(n);
}

type Props = {
  counters: FinanceCounters;
};

export function FinanceCountersStrip({ counters }: Props) {
  const cells = [
    { code: "F-01", label: "درآمد ماه", value: counters.monthlyIncome },
    { code: "F-02", label: "هزینه ماه", value: counters.monthlyExpense },
    { code: "F-03", label: "خالص ماه", value: counters.monthlyNet },
    {
      code: "F-04",
      label: "چک‌های در انتظار",
      value: counters.pendingChecksCount,
      sub: formatMoney(counters.pendingChecksAmount),
    },
    {
      code: "F-05",
      label: "چک ۷ روز آینده",
      value: counters.dueSoonChecksCount,
    },
  ];

  return (
    <div className="grid grid-cols-2 border border-ink/20 sm:grid-cols-3 lg:grid-cols-5">
      {cells.map((cell) => (
        <div key={cell.code} className="border-b border-e border-ink/10 p-3 last:border-e-0">
          <p className="font-mono text-[10px] text-ink-soft" data-latin-nums="true">
            {cell.code}
          </p>
          <p className="mt-1 text-xs text-ink-soft">{cell.label}</p>
          <p className="mt-1 text-lg font-semibold" data-latin-nums="true">
            {typeof cell.value === "number" && cell.code !== "F-04" && cell.code !== "F-05"
              ? formatMoney(cell.value)
              : cell.value}
          </p>
          {"sub" in cell && cell.sub ? (
            <p className="text-[10px] text-ink-soft" data-latin-nums="true">
              {cell.sub} تومان
            </p>
          ) : null}
        </div>
      ))}
    </div>
  );
}
