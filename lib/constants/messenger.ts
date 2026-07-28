import type { ChatPostPolicy, ChatRoomKind } from "@prisma/client";

export const CHAT_ROOM_KIND_LABELS_FA: Record<ChatRoomKind, string> = {
  DEPARTMENT: "دپارتمان",
  GROUP: "گروه",
  CHANNEL: "کانال",
};

export const CHAT_POST_POLICY_LABELS_FA: Record<ChatPostPolicy, string> = {
  ALL_MEMBERS: "همه اعضا",
  ADMINS_ONLY: "فقط مدیران",
};

export const CHAT_MEMBER_ROLE_LABELS_FA = {
  MEMBER: "عضو",
  ADMIN: "مدیر",
} as const;

export function isOmnipresenceMemberRole(
  role: string,
): boolean {
  return role === "OPERATIONS_MANAGER" || role === "SUPER_ADMIN";
}
