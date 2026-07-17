import Link from "next/link";
import type { CompanyKind } from "@prisma/client";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { COMPANY_KIND_LABELS_FA } from "@/lib/constants/organizations";

export type CompanyRow = {
  id: string;
  name: string;
  nameEn: string | null;
  kind: CompanyKind;
  isActive: boolean;
  _count: { projects: number };
};

type Props = { items: CompanyRow[] };

export function CompanyTable({ items }: Props) {
  if (items.length === 0) {
    return (
      <Alert tone="info" title="شرکتی نیست">
        با این فیلتر موردی یافت نشد.
      </Alert>
    );
  }

  return (
    <div className="overflow-x-auto border border-ink/20">
      <table className="w-full min-w-[720px] text-sm">
        <thead>
          <tr className="border-b border-ink/20 bg-paper-dim/70 text-start">
            <th className="px-3 py-2 font-mono text-[10px] font-normal">نام</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">نوع</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">
              تعداد پروژه
            </th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">وضعیت</th>
          </tr>
        </thead>
        <tbody>
          {items.map((row) => (
            <tr
              key={row.id}
              className="border-b border-ink/10 hover:bg-paper-dim/40"
            >
              <td className="px-3 py-2">
                <Link
                  href={`/admin/organizations/companies/${row.id}`}
                  className="underline-offset-2 hover:underline"
                >
                  {row.name}
                </Link>
                {row.nameEn ? (
                  <p className="font-mono text-[10px] text-ink-soft">
                    {row.nameEn}
                  </p>
                ) : null}
              </td>
              <td className="px-3 py-2 text-ink-soft">
                {COMPANY_KIND_LABELS_FA[row.kind]}
              </td>
              <td className="px-3 py-2 font-mono" data-latin-nums="true">
                {row._count.projects}
              </td>
              <td className="px-3 py-2">
                <Badge>{row.isActive ? "فعال" : "غیرفعال"}</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
