import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { MessengerRoomForm } from "@/components/messenger/messenger-room-form";
import { MessengerRoomTable } from "@/components/messenger/messenger-room-table";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions/resolve";
import {
  listAdminRooms,
  listManagedDepartmentsForActor,
} from "@/lib/services/messenger/rooms/admin-queries";
import { hasMessengerAdminAccess } from "@/lib/services/messenger/permissions";

export const metadata: Metadata = { title: "مدیریت پیام‌رسان" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function MessengerAdminPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasMessengerAdminAccess(actor))) redirect("/dashboard");

  const params = await searchParams;
  const createMode = params.create === "1";
  const canManageAll = await hasPermission(actor, "messenger.manage_rooms");

  const [rooms, departments] = await Promise.all([
    listAdminRooms(actor),
    createMode ? listManagedDepartmentsForActor(actor) : Promise.resolve([]),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="MESSENGER"
          title="اتاق‌های گفتگو"
          dwgNo="MSG-ADMIN-01"
          description="ایجاد و مدیریت گروه‌ها و کانال‌ها. اتاق‌های دپارتمان به‌صورت سیستمی مدیریت می‌شوند."
          className="border-b-0 pb-0"
        />
        <div className="flex gap-2">
          {createMode ? (
            <Link
              href="/admin/messenger"
              className="border border-ink/25 px-3 py-2 text-sm"
            >
              لغو ایجاد
            </Link>
          ) : (
            <Link
              href="/admin/messenger?create=1"
              className="border border-blueprint bg-blueprint px-3 py-2 text-sm text-paper"
            >
              اتاق جدید
            </Link>
          )}
        </div>
      </div>

      {createMode ? (
        <section className="border border-ink/20 p-4">
          <h2 className="mb-4 text-sm font-semibold">ایجاد اتاق گفتگو</h2>
          <MessengerRoomForm
            requiresDepartment={!canManageAll}
            departments={departments}
          />
        </section>
      ) : null}

      <MessengerRoomTable rooms={rooms} />
    </div>
  );
}
