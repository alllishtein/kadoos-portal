import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { AssignAppRoleForm } from "@/components/rbac/assign-app-role-form";
import { UserDetailPanel } from "@/components/users/user-detail-panel";
import { UserForm } from "@/components/users/user-form";
import { UserHeader } from "@/components/users/user-header";
import { UserPasswordAdminPanel } from "@/components/users/user-password-admin-panel";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { staffRolesVisibleTo } from "@/lib/constants/roles";
import { listAssignableAppRoles } from "@/lib/services/rbac/queries";
import { UserAdminServiceError } from "@/lib/services/user-admin/errors";
import { hasUserAdminAccess } from "@/lib/services/user-admin/permissions";
import { getUser } from "@/lib/services/user-admin/queries";

export const metadata: Metadata = { title: "جزئیات کاربر" };

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function UserDetailPage({ params }: PageProps) {
  const actorUser = await requireAuth();
  const gateActor = { id: actorUser.id, role: actorUser.role, appRoleId: actorUser.appRoleId };
  if (!(await hasUserAdminAccess(gateActor))) redirect("/dashboard");

  const { id } = await params;
  let user;
  try {
    user = await getUser(
      {
        id: actorUser.id,
        role: actorUser.role,
        appRoleId: actorUser.appRoleId,
      },
      id,
    );
  } catch (error) {
    if (error instanceof UserAdminServiceError && error.code === "NOT_FOUND") {
      notFound();
    }
    throw error;
  }

  const displayName = user.name?.trim() || user.mobile;
  const actor = {
    id: actorUser.id,
    role: actorUser.role,
    appRoleId: actorUser.appRoleId,
  };
  const assignableAppRoles = await listAssignableAppRoles(actor);
  const assignableStaffRoles = staffRolesVisibleTo(actorUser.role);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="IDENTITY"
          title={displayName}
          dwgNo="G-01-D"
          className="border-b-0 pb-0"
        />
        <Link
          href="/admin/users"
          className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
        >
          بازگشت
        </Link>
      </div>

      <UserHeader
        user={user}
        actorId={actorUser.id}
        assignableRoles={assignableStaffRoles}
      />

      {actorUser.role === "SUPER_ADMIN" ? (
        <UserPasswordAdminPanel
          userId={user.id}
          passwordLoginEnabled={user.passwordLoginEnabled}
          hasPassword={user.hasPassword}
          passwordUpdatedAt={user.passwordUpdatedAt}
        />
      ) : null}

      <UserDetailPanel
        employeeProfile={user.employeeProfile}
        departmentOps={user.departmentOps}
        projectAssigns={user.projectAssigns}
      />

      <section className="border border-ink/20 p-4">
        <h2 className="mb-4 text-sm font-semibold">نقش دسترسی (RBAC)</h2>
        <p className="mb-3 text-sm text-ink-soft">
          نقش فعلی سازگاری:{" "}
          <span className="font-mono text-xs" data-latin-nums="true">
            {user.role}
          </span>
          {user.appRole ? (
            <>
              {" "}
              — بسته: {user.appRole.nameFa}{" "}
              <span className="font-mono text-xs" data-latin-nums="true">
                ({user.appRole.code})
              </span>
            </>
          ) : null}
        </p>
        <AssignAppRoleForm
          userId={user.id}
          currentAppRoleId={user.appRoleId}
          roles={assignableAppRoles}
        />
      </section>

      <section className="border border-ink/20 p-4">
        <h2 className="mb-4 text-sm font-semibold">ویرایش پروفایل</h2>
        <UserForm
          mode="edit"
          initial={{
            id: user.id,
            name: user.name,
            email: user.email,
            accountKind: user.accountKind,
          }}
        />
      </section>
    </div>
  );
}
