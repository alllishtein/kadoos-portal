import Link from "next/link";
import type { FieldMissionStatus, MissionAgency } from "@prisma/client";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  ResponsiveTable,
  type ResponsiveTableColumn,
} from "@/components/ui/responsive-table";
import {
  FIELD_MISSION_STATUS_LABELS_FA,
  MISSION_AGENCY_LABELS_FA,
} from "@/lib/constants/operations";

export type MissionRow = {
  id: string;
  agency: MissionAgency;
  status: FieldMissionStatus;
  companyLabel: string | null;
  scheduledAt: Date | string | null;
  createdAt: Date | string;
  company: { name: string } | null;
  createdBy: { name: string | null; mobile: string };
  _count: { comments: number; events: number };
};

type Props = { items: MissionRow[] };

function formatScheduled(value: Date | string | null) {
  return value
    ? new Intl.DateTimeFormat("fa-IR").format(new Date(value))
    : "—";
}

const columns: ResponsiveTableColumn<MissionRow>[] = [
  {
    id: "agency",
    header: "ارگان",
    cell: (row) => (
      <Link
        href={`/admin/missions/${row.id}`}
        className="underline-offset-2 hover:underline"
      >
        {MISSION_AGENCY_LABELS_FA[row.agency]}
      </Link>
    ),
    card: {
      role: "primary",
      value: (row) => MISSION_AGENCY_LABELS_FA[row.agency],
    },
  },
  {
    id: "status",
    header: "وضعیت",
    cell: (row) => (
      <Badge>{FIELD_MISSION_STATUS_LABELS_FA[row.status]}</Badge>
    ),
    card: {
      role: "secondary",
      value: (row) => (
        <>
          <Badge>{FIELD_MISSION_STATUS_LABELS_FA[row.status]}</Badge>
          <span className="font-mono" data-latin-nums="true">
            {formatScheduled(row.scheduledAt)}
          </span>
        </>
      ),
    },
  },
  {
    id: "company",
    header: "شرکت",
    cellClassName: "text-ink-soft",
    cell: (row) => row.company?.name ?? row.companyLabel ?? "—",
    card: { role: "field", label: "شرکت" },
  },
  {
    id: "scheduledAt",
    header: "زمان‌بندی",
    cellClassName: "font-mono text-xs text-ink-soft",
    cell: (row) => (
      <span data-latin-nums="true">{formatScheduled(row.scheduledAt)}</span>
    ),
  },
  {
    id: "createdBy",
    header: "ایجادکننده",
    cellClassName: "text-ink-soft",
    cell: (row) => row.createdBy.name ?? row.createdBy.mobile,
    card: { role: "field", label: "ایجادکننده" },
  },
];

export function MissionTable({ items }: Props) {
  if (items.length === 0) {
    return (
      <Alert tone="info" title="مأموریتی نیست">
        با این فیلتر موردی یافت نشد.
      </Alert>
    );
  }

  return (
    <ResponsiveTable
      items={items}
      getRowKey={(row) => row.id}
      getRowHref={(row) => `/admin/missions/${row.id}`}
      columns={columns}
      tableClassName="w-full text-sm"
      minWidthClassName="min-w-[720px]"
    />
  );
}
