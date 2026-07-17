import Link from "next/link";
import type {
  FieldMissionStatus,
  MissionAgency,
} from "@prisma/client";

import {
  FIELD_MISSION_STATUS_LABELS_FA,
  MISSION_AGENCY_LABELS_FA,
} from "@/lib/constants/operations";

type Item = {
  id: string;
  agency: MissionAgency;
  status: FieldMissionStatus;
  companyLabel: string | null;
  company: { name: string } | null;
  createdAt: Date | string;
};

export function UnscheduledMissionsPanel({ items }: { items: Item[] }) {
  return (
    <section className="border border-ink/20">
      <div className="flex items-center justify-between border-b border-ink/20 bg-paper-dim/60 px-3 py-2">
        <h2 className="text-sm font-semibold">مأموریت‌های بدون زمان‌بندی</h2>
        <span className="font-mono text-xs text-ink-soft">{items.length}</span>
      </div>
      {items.length === 0 ? (
        <p className="px-3 py-5 text-sm text-ink-soft">موردی وجود ندارد.</p>
      ) : (
        <div className="divide-y divide-ink/10">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/admin/missions/${item.id}`}
              className="grid gap-1 px-3 py-3 hover:bg-paper-dim/40 md:grid-cols-[1fr_auto]"
            >
              <span className="text-sm">
                {MISSION_AGENCY_LABELS_FA[item.agency]}
                {item.company?.name ?? item.companyLabel
                  ? ` — ${item.company?.name ?? item.companyLabel}`
                  : ""}
              </span>
              <span className="text-xs text-ink-soft">
                {FIELD_MISSION_STATUS_LABELS_FA[item.status]}
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
