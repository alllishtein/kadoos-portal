import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AppRoleTable } from "@/components/rbac/app-role-table";
import { Alert } from "@/components/ui/alert";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions/resolve";
import { listAppRoles } from "@/lib/services/rbac/queries";

export const metadata: Metadata = { title: "نقش‌ها و دسترسی‌ها" };

export default async function RolesAccessPage() {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  const allowed = await hasPermission(actor, "rbac.manage");
  if (!allowed) redirect("/dashboard");

  const roles = await listAppRoles(actor);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="IDENTITY"
          title="نقش‌ها و دسترسی‌ها"
          dwgNo="G-02"
          description="نقش‌های سیستمی و سفارشی (ADR-037). نقش مدیر ارشد در این فهرست نیست — فقط مالک پلتفرم است و قابل انتساب نیست."
          className="border-b-0 pb-0"
        />
        <div className="flex gap-2">
          <Link
            href="/admin/users"
            className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
          >
            کاربران
          </Link>
          <Link
            href="/admin/users/roles/new"
            className="border border-blueprint bg-blueprint px-3 py-2 text-sm text-paper"
          >
            نقش سفارشی جدید
          </Link>
        </div>
      </div>

      <Alert tone="info">
        کلیدهای دسترسی در کد تعریف شده‌اند. شما بسته‌های نقش می‌سازید و همان
        کلیدها را روشن/خاموش می‌کنید — نه دسترسی آزاد بدون پشتیبانی کد.
      </Alert>

      <AppRoleTable roles={roles} />
    </div>
  );
}
