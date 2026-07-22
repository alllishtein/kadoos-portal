import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { AppRoleDetailEditor } from "@/components/rbac/app-role-detail-editor";
import { Badge } from "@/components/ui/badge";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions/resolve";
import { getAppRole } from "@/lib/services/rbac/queries";

export const metadata: Metadata = { title: "جزئیات نقش" };

type PageProps = { params: Promise<{ id: string }> };

export default async function AppRoleDetailPage({ params }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasPermission(actor, "rbac.manage"))) redirect("/dashboard");

  const { id } = await params;
  const role = await getAppRole(actor, id);
  if (!role) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="IDENTITY"
          title={role.nameFa}
          dwgNo="G-02-D"
          className="border-b-0 pb-0"
        />
        <div className="flex items-center gap-2">
          <Badge>{role.isActive ? "فعال" : "غیرفعال"}</Badge>
          <Link
            href="/admin/users/roles"
            className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
          >
            بازگشت
          </Link>
        </div>
      </div>
      <AppRoleDetailEditor role={role} />
    </div>
  );
}
