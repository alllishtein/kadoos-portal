import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { MessengerThread } from "@/components/messenger/messenger-thread";
import { requireAuth } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions/resolve";
import { listMessages } from "@/lib/services/messenger/messages/list";
import { listRoomParticipantsForActor } from "@/lib/services/messenger/rooms/members";
import { getThreadRoomForActor } from "@/lib/services/messenger/rooms/thread";

export const metadata: Metadata = { title: "گفتگو" };

type PageProps = {
  params: Promise<{ roomId: string }>;
};

export default async function MessengerThreadPage({ params }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };

  if (!(await hasPermission(actor, "messenger.read"))) {
    redirect("/dashboard");
  }

  const { roomId } = await params;

  const [room, messageResult, participants] = await Promise.all([
    getThreadRoomForActor(actor, roomId),
    listMessages(roomId, actor, { take: 50 }),
    listRoomParticipantsForActor(actor, roomId),
  ]);

  return (
    <MessengerThread
      room={room}
      actorId={user.id}
      initialMessages={messageResult.messages}
      initialHasMore={messageResult.hasMore}
      participants={participants.map((member) => ({
        userId: member.userId,
        role: member.role,
        user: {
          id: member.user.id,
          name: member.user.name,
          mobile: member.user.mobile,
        },
      }))}
    />
  );
}
