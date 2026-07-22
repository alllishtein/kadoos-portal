"use client";

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { ROLE_LABELS_FA } from "@/lib/constants/roles";
import type { Role } from "@prisma/client";

type RoleRow = {
  id: string;
  code: string;
  nameFa: string;
  isSystem: boolean;
  isActive: boolean;
  compatibilityRole: Role;
  _count: { permissions: number; users: number };
};

type Props = { roles: RoleRow[] };

export function AppRoleTable({ roles }: Props) {
  return (
    <div className="overflow-x-auto border border-ink/20">
      <table className="w-full min-w-[860px] text-sm">
        <thead>
          <tr className="border-b border-ink/20 bg-paper-dim/70">
            <th className="px-3 py-2 text-start font-normal">نقش</th>
            <th className="px-3 py-2 text-start font-normal">کد</th>
            <th className="px-3 py-2 text-start font-normal">سازگاری</th>
            <th className="px-3 py-2 text-start font-normal">دسترسی‌ها</th>
            <th className="px-3 py-2 text-start font-normal">کاربران</th>
            <th className="px-3 py-2 text-start font-normal">وضعیت</th>
          </tr>
        </thead>
        <tbody>
          {roles.map((role) => (
            <tr
              key={role.id}
              className="border-b border-ink/10 last:border-b-0 hover:bg-paper-dim/40"
            >
              <td className="px-3 py-2">
                <Link
                  href={`/admin/users/roles/${role.id}`}
                  className="underline-offset-2 hover:underline"
                >
                  {role.nameFa}
                </Link>
                {role.isSystem ? (
                  <span className="ms-2 text-[10px] text-ink-soft">سیستمی</span>
                ) : null}
              </td>
              <td
                className="px-3 py-2 font-mono text-xs"
                data-latin-nums="true"
              >
                {role.code}
              </td>
              <td className="px-3 py-2 text-ink-soft">
                {ROLE_LABELS_FA[role.compatibilityRole]}
              </td>
              <td
                className="px-3 py-2 font-mono text-xs"
                data-latin-nums="true"
              >
                {role._count.permissions}
              </td>
              <td
                className="px-3 py-2 font-mono text-xs"
                data-latin-nums="true"
              >
                {role._count.users}
              </td>
              <td className="px-3 py-2">
                <Badge>{role.isActive ? "فعال" : "غیرفعال"}</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
