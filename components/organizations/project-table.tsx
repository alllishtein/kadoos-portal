import Link from "next/link";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  ResponsiveTable,
  type ResponsiveTableColumn,
} from "@/components/ui/responsive-table";

export type ProjectRow = {
  id: string;
  name: string;
  code: string | null;
  isActive: boolean;
  company: { id: string; name: string } | null;
};

type Props = { items: ProjectRow[] };

const columns: ResponsiveTableColumn<ProjectRow>[] = [
  {
    id: "name",
    header: "نام",
    cell: (row) => (
      <Link
        href={`/admin/organizations/projects/${row.id}`}
        className="underline-offset-2 hover:underline"
      >
        {row.name}
      </Link>
    ),
    card: {
      role: "primary",
      value: (row) => row.name,
    },
  },
  {
    id: "code",
    header: "کد",
    cellClassName: "font-mono text-xs",
    cell: (row) => <span data-latin-nums="true">{row.code ?? "—"}</span>,
    card: { role: "field", label: "کد" },
  },
  {
    id: "company",
    header: "شرکت",
    cellClassName: "text-ink-soft",
    cell: (row) => row.company?.name ?? "—",
    card: { role: "field", label: "شرکت" },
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

export function ProjectTable({ items }: Props) {
  if (items.length === 0) {
    return (
      <Alert tone="info" title="پروژه‌ای نیست">
        با این فیلتر موردی یافت نشد.
      </Alert>
    );
  }

  return (
    <ResponsiveTable
      items={items}
      getRowKey={(row) => row.id}
      getRowHref={(row) => `/admin/organizations/projects/${row.id}`}
      columns={columns}
      tableClassName="w-full text-sm"
      minWidthClassName="min-w-[720px]"
    />
  );
}
