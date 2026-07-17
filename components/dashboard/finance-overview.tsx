import { FinanceCountersStrip } from "@/components/financial/counters";
import type { FinanceCounters } from "@/lib/services/financial/queries";

type Props = {
  counters: FinanceCounters;
};

export function FinanceOverview({ counters }: Props) {
  return (
    <div role="group" aria-label="شاخص‌های مالی">
      <FinanceCountersStrip counters={counters} />
    </div>
  );
}
