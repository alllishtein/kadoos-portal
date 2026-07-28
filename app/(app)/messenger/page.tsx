import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { MessengerInboxList } from "@/components/messenger/messenger-inbox-list";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions/resolve";
import { listInboxForActor } from "@/lib/services/messenger/rooms/inbox";

export const metadata: Metadata = { title: "پیام‌رسان" };

export default async function MessengerInboxPage() {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };

  if (!(await hasPermission(actor, "messenger.read"))) {
    redirect("/dashboard");
  }

  const rooms = await listInboxForActor(actor);

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="MESSENGER"
        title="پیام‌رسان"
        dwgNo="MSG-01"
        description="گفتگوهای دپارتمان، گروه و کانال"
        className="border-b-0 pb-0"
      />
      <MessengerInboxList initialRooms={rooms} />
    </div>
  );
}
