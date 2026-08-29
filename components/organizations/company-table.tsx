import Link from "next/link";
import type { CompanyKind } from "@prisma/client";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  ResponsiveTable,
  type ResponsiveTableColumn,
} from "@/components/ui/responsive-table";
import { COMPANY_KIND_LABELS_FA } from "@/lib/constants/organizations";

export type CompanyRow = {
  id: string;
  name: string;
  nameEn: string | null;
  kind: CompanyKind;
  kinds?: CompanyKind[];
  isActive: boolean;
  _count: { projects: number };
};

type Props = { items: CompanyRow[] };

const columns: ResponsiveTableColumn<CompanyRow>[] = [
  {
    id: "name",
    header: "نام",
    cell: (row) => (
      <>
        <Link
          href={`/admin/organizations/companies/${row.id}`}
          className="underline-offset-2 hover:underline"
        >
          {row.name}
        </Link>
        {row.nameEn ? (
          <p className="font-mono text-[10px] text-ink-soft">{row.nameEn}</p>
        ) : null}
      </>
    ),
    card: {
      role: "primary",
      value: (row) => (
        <>
          {row.name}
          {row.nameEn ? (
            <p className="mt-0.5 font-mono text-[10px] font-normal text-ink-soft">
              {row.nameEn}
            </p>
          ) : null}
        </>
      ),
    },
  },
  {
    id: "kind",
    header: "نوع",
    cellClassName: "text-ink-soft",
    cell: (row) =>
      (row.kinds?.length ? row.kinds : [row.kind])
        .map((k) => COMPANY_KIND_LABELS_FA[k])
        .join(" · "),
    card: { role: "field", label: "نوع" },
  },
  {
    id: "projects",
    header: "تعداد پروژه",
    cellClassName: "font-mono",
    cell: (row) => <span data-latin-nums="true">{row._count.projects}</span>,
    card: { role: "field", label: "تعداد پروژه" },
  },
  {
    id: "status",
    header: "وضعیت",
    cell: (row) => <Badge>{row.isActive ? "فعال" : "غیرفعال"}</Badge>,
    card: {
      role: "secondary",
      value: (row) => <Badge>{row.isActive ? "فعال" : "غیرفعال"}</Badge>,
    },
  },
];

export function CompanyTable({ items }: Props) {
  if (items.length === 0) {
    return (
      <Alert tone="info" title="شرکتی نیست">
        با این فیلتر موردی یافت نشد.
      </Alert>
    );
  }

  return (
    <ResponsiveTable
      items={items}
      getRowKey={(row) => row.id}
      getRowHref={(row) => `/admin/organizations/companies/${row.id}`}
      columns={columns}
      tableClassName="w-full text-sm"
      minWidthClassName="min-w-[720px]"
    />
  );
}
