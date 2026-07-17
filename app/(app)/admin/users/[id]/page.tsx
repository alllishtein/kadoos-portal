import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { UserDetailPanel } from "@/components/users/user-detail-panel";
import { UserForm } from "@/components/users/user-form";
import { UserHeader } from "@/components/users/user-header";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { UserAdminServiceError } from "@/lib/services/user-admin/errors";
import { canAccessUserAdmin } from "@/lib/services/user-admin/permissions";
import { getUser } from "@/lib/services/user-admin/queries";

export const metadata: Metadata = { title: "جزئیات کاربر" };

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function UserDetailPage({ params }: PageProps) {
  const actorUser = await requireAuth();
  if (!canAccessUserAdmin(actorUser.role)) redirect("/dashboard");

  const { id } = await params;
  let user;
  try {
    user = await getUser({ id: actorUser.id, role: actorUser.role }, id);
  } catch (error) {
    if (error instanceof UserAdminServiceError && error.code === "NOT_FOUND") {
      notFound();
    }
    throw error;
  }

  const displayName = user.name?.trim() || user.mobile;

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

      <UserHeader user={user} actorId={actorUser.id} />

      <UserDetailPanel
        employeeProfile={user.employeeProfile}
        departmentOpsCount={user._count.departmentOps}
        projectAssignsCount={user._count.projectAssigns}
      />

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
