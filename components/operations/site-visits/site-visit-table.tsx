import Link from "next/link";
import type { SiteVisitStatus, VisitDiscipline } from "@prisma/client";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  ResponsiveTable,
  type ResponsiveTableColumn,
} from "@/components/ui/responsive-table";
import {
  SITE_VISIT_STATUS_LABELS_FA,
  VISIT_DISCIPLINE_LABELS_FA,
} from "@/lib/constants/operations";

export type SiteVisitRow = {
  id: string;
  status: SiteVisitStatus;
  discipline: VisitDiscipline;
  disciplines?: VisitDiscipline[];
  scheduledAt: Date | string | null;
  createdAt: Date | string;
  project: { id: string; name: string; code: string | null };
  createdBy: { name: string | null; mobile: string };
  report: { id: string } | null;
};

type Props = { items: SiteVisitRow[] };

function formatScheduled(value: Date | string | null) {
  return value
    ? new Intl.DateTimeFormat("fa-IR").format(new Date(value))
    : "—";
}

const columns: ResponsiveTableColumn<SiteVisitRow>[] = [
  {
    id: "project",
    header: "پروژه",
    cell: (row) => (
      <>
        <Link
          href={`/admin/site-visits/${row.id}`}
          className="underline-offset-2 hover:underline"
        >
          {row.project.name}
        </Link>
        {row.project.code ? (
          <p
            className="font-mono text-[10px] text-ink-soft"
            data-latin-nums="true"
          >
            {row.project.code}
          </p>
        ) : null}
      </>
    ),
    card: {
      role: "primary",
      value: (row) => (
        <>
          {row.project.name}
          {row.project.code ? (
            <p
              className="mt-0.5 font-mono text-[10px] font-normal text-ink-soft"
              data-latin-nums="true"
            >
              {row.project.code}
            </p>
          ) : null}
        </>
      ),
    },
  },
  {
    id: "discipline",
    header: "رشته",
    cellClassName: "text-ink-soft",
    cell: (row) =>
      row.disciplines?.length
        ? row.disciplines.map((d) => VISIT_DISCIPLINE_LABELS_FA[d]).join(" · ")
        : VISIT_DISCIPLINE_LABELS_FA[row.discipline],
    card: { role: "field", label: "رشته" },
  },
  {
    id: "status",
    header: "وضعیت",
    cell: (row) => (
      <Badge>{SITE_VISIT_STATUS_LABELS_FA[row.status]}</Badge>
    ),
    card: {
      role: "secondary",
      value: (row) => (
        <>
          <Badge>{SITE_VISIT_STATUS_LABELS_FA[row.status]}</Badge>
          <span className="font-mono" data-latin-nums="true">
            {formatScheduled(row.scheduledAt)}
          </span>
        </>
      ),
    },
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
    id: "report",
    header: "گزارش",
    cellClassName: "text-xs text-ink-soft",
    cell: (row) => (row.report ? "دارد" : "—"),
    card: { role: "field", label: "گزارش" },
  },
];

export function SiteVisitTable({ items }: Props) {
  if (items.length === 0) {
    return (
      <Alert tone="info" title="بازدیدی نیست">
        با این فیلتر موردی یافت نشد.
      </Alert>
    );
  }

  return (
    <ResponsiveTable
      items={items}
      getRowKey={(row) => row.id}
      getRowHref={(row) => `/admin/site-visits/${row.id}`}
      columns={columns}
      tableClassName="w-full text-sm"
      minWidthClassName="min-w-[720px]"
    />
  );
}
