import Link from "next/link";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  CHAT_POST_POLICY_LABELS_FA,
  CHAT_ROOM_KIND_LABELS_FA,
} from "@/lib/constants/messenger";

type RoomRow = {
  id: string;
  kind: "GROUP" | "CHANNEL" | "DEPARTMENT";
  nameFa: string;
  postPolicy: "ALL_MEMBERS" | "ADMINS_ONLY";
  isActive: boolean;
  memberCount: number;
  department: { id: string; nameFa: string } | null;
};

type Props = { rooms: RoomRow[] };

export function MessengerRoomTable({ rooms }: Props) {
  if (rooms.length === 0) {
    return <Alert tone="info">اتاق گفتگویی تعریف نشده است.</Alert>;
  }

  return (
    <div className="overflow-x-auto border border-ink/20">
      <table className="w-full min-w-[820px] text-sm">
        <thead>
          <tr className="border-b border-ink/20 bg-paper-dim/70">
            <th className="px-3 py-2 text-start font-normal">نام</th>
            <th className="px-3 py-2 text-start font-normal">نوع</th>
            <th className="px-3 py-2 text-start font-normal">سیاست ارسال</th>
            <th className="px-3 py-2 text-start font-normal">دپارتمان</th>
            <th className="px-3 py-2 text-start font-normal">اعضا</th>
            <th className="px-3 py-2 text-start font-normal">وضعیت</th>
          </tr>
        </thead>
        <tbody>
          {rooms.map((room) => (
            <tr
              key={room.id}
              className="border-b border-ink/10 last:border-b-0 hover:bg-paper-dim/40"
            >
              <td className="px-3 py-2">
                <Link
                  href={`/admin/messenger/${room.id}`}
                  className="underline-offset-2 hover:underline"
                >
                  {room.nameFa}
                </Link>
              </td>
              <td className="px-3 py-2 text-ink-soft">
                {CHAT_ROOM_KIND_LABELS_FA[room.kind]}
              </td>
              <td className="px-3 py-2 text-ink-soft">
                {CHAT_POST_POLICY_LABELS_FA[room.postPolicy]}
              </td>
              <td className="px-3 py-2 text-ink-soft">
                {room.department?.nameFa ?? "—"}
              </td>
              <td
                className="px-3 py-2 font-mono text-xs"
                data-latin-nums="true"
              >
                {room.memberCount}
              </td>
              <td className="px-3 py-2">
                <Badge>{room.isActive ? "فعال" : "غیرفعال"}</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
