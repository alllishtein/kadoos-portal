import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AppRoleCreateForm } from "@/components/rbac/app-role-create-form";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions/resolve";

export const metadata: Metadata = { title: "نقش سفارشی جدید" };

export default async function NewAppRolePage() {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasPermission(actor, "rbac.manage"))) redirect("/dashboard");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="IDENTITY"
          title="نقش سفارشی جدید"
          dwgNo="G-02-N"
          className="border-b-0 pb-0"
        />
        <Link
          href="/admin/users/roles"
          className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
        >
          بازگشت
        </Link>
      </div>
      <section className="border border-ink/20 p-4">
        <AppRoleCreateForm />
      </section>
    </div>
  );
}
