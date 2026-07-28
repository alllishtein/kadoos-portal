import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { MessengerRoomDeactivateButton } from "@/components/messenger/messenger-room-deactivate-button";
import { MessengerRoomMemberPanel } from "@/components/messenger/messenger-room-member-panel";
import { MessengerRoomUpdateForm } from "@/components/messenger/messenger-room-update-form";
import { Badge } from "@/components/ui/badge";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import {
  CHAT_POST_POLICY_LABELS_FA,
  CHAT_ROOM_KIND_LABELS_FA,
} from "@/lib/constants/messenger";
import {
  getAdminRoom,
  listAssignableStaffForRoom,
} from "@/lib/services/messenger/rooms/admin-queries";
import { hasMessengerAdminAccess } from "@/lib/services/messenger/permissions";

export const metadata: Metadata = { title: "اتاق گفتگو" };

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function MessengerRoomAdminPage({ params }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasMessengerAdminAccess(actor))) redirect("/dashboard");

  const { id } = await params;
  const [room, users] = await Promise.all([
    getAdminRoom(actor, id),
    listAssignableStaffForRoom(actor, id),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="MESSENGER"
          title={room.nameFa}
          dwgNo="MSG-ADMIN-01-D"
          className="border-b-0 pb-0"
        />
        <Link
          href="/admin/messenger"
          className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
        >
          بازگشت
        </Link>
      </div>

      <section className="flex flex-wrap items-center justify-between gap-3 border border-ink/20 p-4">
        <div>
          <p className="text-sm font-semibold">{room.nameFa}</p>
          <p className="mt-2 text-sm text-ink-soft">
            نوع: {CHAT_ROOM_KIND_LABELS_FA[room.kind]}
          </p>
          <p className="mt-1 text-sm text-ink-soft">
            سیاست ارسال: {CHAT_POST_POLICY_LABELS_FA[room.postPolicy]}
          </p>
          {room.department ? (
            <p className="mt-1 text-sm text-ink-soft">
              دپارتمان: {room.department.nameFa}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col items-end gap-2">
          <Badge>{room.isActive ? "فعال" : "غیرفعال"}</Badge>
          <MessengerRoomDeactivateButton
            roomId={room.id}
            isActive={room.isActive}
          />
        </div>
      </section>

      {room.isActive ? (
        <section className="border border-ink/20 p-4">
          <h2 className="mb-4 text-sm font-semibold">تنظیمات اتاق</h2>
          <MessengerRoomUpdateForm
            roomId={room.id}
            initial={{
              nameFa: room.nameFa,
              postPolicy: room.postPolicy,
            }}
          />
        </section>
      ) : null}

      <MessengerRoomMemberPanel
        roomId={room.id}
        roomIsActive={room.isActive}
        members={room.members}
        users={users}
      />
    </div>
  );
}
