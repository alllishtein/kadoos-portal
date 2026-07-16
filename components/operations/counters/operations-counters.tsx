import type { OperationsCounters } from "@/lib/services/operations/counters";

type Props = {
  counters: OperationsCounters;
  showMissions?: boolean;
};

export function OperationsCountersStrip({
  counters,
  showMissions = true,
}: Props) {
  const cells = [
    ...(showMissions
      ? [
          {
            code: "O-01",
            label: "مأموریت‌های فعال",
            value: counters.activeMissions,
          },
          {
            code: "O-02",
            label: "مأموریت‌های من",
            value: counters.myMissions,
          },
          {
            code: "O-04",
            label: "تکمیل‌شده این ماه",
            value: counters.completedMissionsThisMonth,
          },
          {
            code: "O-05",
            label: "مأموریت‌های معوق",
            value: counters.overdueMissions,
          },
        ]
      : []),
    {
      code: "O-03",
      label: "بازدیدهای پیش‌رو",
      value: counters.upcomingSiteVisits,
    },
  ];

  return (
    <div
      className={`grid grid-cols-2 border border-ink/20 sm:grid-cols-3 ${showMissions ? "lg:grid-cols-5" : "lg:grid-cols-1"}`}
    >
      {cells.map((cell) => (
        <div
          key={cell.code}
          className="border-b border-e border-ink/10 p-3 last:border-e-0"
        >
          <p
            className="font-mono text-[10px] text-ink-soft"
            data-latin-nums="true"
          >
            {cell.code}
          </p>
          <p className="mt-1 text-xs text-ink-soft">{cell.label}</p>
          <p className="mt-1 text-lg font-semibold" data-latin-nums="true">
            {cell.value}
          </p>
        </div>
      ))}
    </div>
  );
}
