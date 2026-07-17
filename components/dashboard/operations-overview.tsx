import { OperationsCountersStrip } from "@/components/operations/counters/operations-counters";
import type { OperationsCounters } from "@/lib/services/operations/counters";

type Props = {
  counters: OperationsCounters;
  showMissions: boolean;
};

export function OperationsOverview({ counters, showMissions }: Props) {
  return (
    <div role="group" aria-label="شاخص‌های عملیات روزانه">
      <OperationsCountersStrip
        counters={counters}
        showMissions={showMissions}
      />
    </div>
  );
}
