import Link from "next/link";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

export type ProjectRow = {
  id: string;
  name: string;
  code: string | null;
  isActive: boolean;
  company: { id: string; name: string } | null;
};

type Props = { items: ProjectRow[] };

export function ProjectTable({ items }: Props) {
  if (items.length === 0) {
    return (
      <Alert tone="info" title="پروژه‌ای نیست">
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
            <th className="px-3 py-2 font-mono text-[10px] font-normal">کد</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">شرکت</th>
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
                  href={`/admin/organizations/projects/${row.id}`}
                  className="underline-offset-2 hover:underline"
                >
                  {row.name}
                </Link>
              </td>
              <td className="px-3 py-2 font-mono text-xs" data-latin-nums="true">
                {row.code ?? "—"}
              </td>
              <td className="px-3 py-2 text-ink-soft">
                {row.company?.name ?? "—"}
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
