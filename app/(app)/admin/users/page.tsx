import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { UserFilters } from "@/components/users/user-filters";
import { UserForm } from "@/components/users/user-form";
import { UserTable } from "@/components/users/user-table";
import { UsersPagination } from "@/components/users/users-pagination";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import {
  rolesVisibleInFilters,
} from "@/lib/constants/roles";
import { listAssignableAppRolesForUserAdmin } from "@/lib/services/rbac/queries";
import { hasUserAdminAccess } from "@/lib/services/user-admin/permissions";
import { listUsers } from "@/lib/services/user-admin/queries";

export const metadata: Metadata = { title: "کاربران" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function UsersPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasUserAdminAccess(actor))) redirect("/dashboard");

  const params = await searchParams;
  const createMode = params.create === "1";
  const list = await listUsers(actor, {
    page: params.page,
    pageSize: params.pageSize,
    q: params.q,
    role: params.role,
    isActive: params.isActive,
  });
  const filterRoles = rolesVisibleInFilters(user.role);
  const createAppRoles = await listAssignableAppRolesForUserAdmin(actor);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="IDENTITY"
          title="کاربران"
          dwgNo="G-01"
          description={`${list.total} کاربر`}
          className="border-b-0 pb-0"
        />
        <div className="flex gap-2">
          <Link
            href="/admin/users/roles"
            className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
          >
            نقش‌ها و دسترسی
          </Link>
          {createMode ? (
            <Link
              href="/admin/users"
              className="border border-ink/25 px-3 py-2 text-sm"
            >
              لغو ایجاد
            </Link>
          ) : (
            <Link
              href="/admin/users?create=1"
              className="border border-blueprint bg-blueprint px-3 py-2 text-sm text-paper"
            >
              کاربر جدید
            </Link>
          )}
        </div>
      </div>

      {createMode ? (
        <section className="border border-ink/20 p-4">
          <h2 className="mb-4 text-sm font-semibold">ایجاد کاربر داخلی</h2>
          <UserForm mode="create" assignableAppRoles={createAppRoles} />
        </section>
      ) : null}

      <UserFilters values={params} roleOptions={filterRoles} />
      <UserTable items={list.items} />
      <UsersPagination
        basePath="/admin/users"
        total={list.total}
        page={list.page}
        pageSize={list.pageSize}
        params={params}
      />
    </div>
  );
}
