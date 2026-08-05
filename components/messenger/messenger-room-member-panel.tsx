"use client";

import type { Role } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { UserAvatar } from "@/components/ui/user-avatar";
import {
  addMessengerRoomMemberAction,
  removeMessengerRoomMemberAction,
} from "@/lib/actions/messenger";
import {
  CHAT_MEMBER_ROLE_LABELS_FA,
  isOmnipresenceMemberRole,
} from "@/lib/constants/messenger";
import { ROLE_LABELS_FA } from "@/lib/constants/roles";
import { formatPersianDate } from "@/lib/utils/persian-date";

type Member = {
  userId: string;
  role: "MEMBER" | "ADMIN";
  joinedAt: string;
  user: {
    id: string;
    name: string | null;
    mobile: string;
    role: Role;
    isActive: boolean;
    hasAvatar?: boolean;
  };
};

type UserOption = {
  id: string;
  name: string | null;
  mobile: string;
  role: Role;
};

type Props = {
  roomId: string;
  roomIsActive: boolean;
  members: Member[];
  users: UserOption[];
};

export function MessengerRoomMemberPanel({
  roomId,
  roomIsActive,
  members,
  users,
}: Props) {
  const router = useRouter();
  const [userId, setUserId] = useState(users[0]?.id ?? "");
  const [loading, setLoading] = useState(false);
  const [removingId, setRemovingId] = useState<string>();
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  const [pendingRemove, setPendingRemove] = useState<{
    userId: string;
    message: string;
  } | null>(null);

  async function onAdd(event: FormEvent) {
    event.preventDefault();
    if (!userId) return;
    setLoading(true);
    setError(undefined);
    setSuccess(undefined);

    const result = await addMessengerRoomMemberAction(roomId, { userId });
    if (!result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }

    setSuccess("عضو به اتاق افزوده شد.");
    setUserId("");
    setLoading(false);
    router.refresh();
  }

  function requestRemove(member: Member) {
    const name = member.user.name ?? member.user.mobile;
    setPendingRemove({
      userId: member.userId,
      message: `عضو «${name}» از اتاق حذف شود؟`,
    });
  }

  async function onRemoveConfirmed() {
    if (!pendingRemove) return;
    const targetId = pendingRemove.userId;
    setRemovingId(targetId);
    setError(undefined);
    setSuccess(undefined);

    const result = await removeMessengerRoomMemberAction(roomId, targetId);
    if (!result.ok) {
      setError(result.message);
      setRemovingId(undefined);
      return;
    }

    setSuccess("عضو حذف شد.");
    setRemovingId(undefined);
    setPendingRemove(null);
    router.refresh();
  }

  return (
    <section className="flex flex-col gap-4 border border-ink/20 p-4">
      <div>
        <p className="font-mono text-[10px] tracking-wider text-line">
          ROOM MEMBERS
        </p>
        <h2 className="mt-1 text-sm font-semibold">اعضای اتاق</h2>
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {success ? <Alert tone="success">{success}</Alert> : null}

      {roomIsActive ? (
        users.length > 0 ? (
          <form
            onSubmit={onAdd}
            className="grid items-end gap-3 md:grid-cols-[minmax(0,1fr)_auto]"
          >
            <FormField id="member-user" label="افزودن عضو">
              <select
                id="member-user"
                value={userId}
                onChange={(event) => setUserId(event.target.value)}
                className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
                required
              >
                <option value="" disabled>
                  انتخاب کاربر
                </option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name ?? user.mobile} — {ROLE_LABELS_FA[user.role]}
                  </option>
                ))}
              </select>
            </FormField>
            <Button type="submit" disabled={loading || !userId}>
              {loading ? "در حال افزودن…" : "افزودن عضو"}
            </Button>
          </form>
        ) : (
          <Alert tone="info">کاربر فعالِ تخصیص‌نیافته‌ای باقی نمانده است.</Alert>
        )
      ) : (
        <Alert tone="info">مدیریت اعضای اتاق غیرفعال مجاز نیست.</Alert>
      )}

      {members.length === 0 ? (
        <Alert tone="error">این اتاق هنوز عضوی ندارد.</Alert>
      ) : (
        <div className="overflow-x-auto border border-ink/20">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-ink/20 bg-paper-dim/70">
                <th className="px-3 py-2 text-start font-normal">نام</th>
                <th className="px-3 py-2 text-start font-normal">نقش سیستم</th>
                <th className="px-3 py-2 text-start font-normal">نقش اتاق</th>
                <th className="px-3 py-2 text-start font-normal">تاریخ عضویت</th>
                <th className="px-3 py-2 text-start font-normal">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => {
                const protectedMember = isOmnipresenceMemberRole(
                  member.user.role,
                );
                return (
                  <tr
                    key={member.userId}
                    className="border-b border-ink/10 last:border-b-0"
                  >
                    <td className="px-3 py-2">
                      <span className="inline-flex items-center gap-2">
                        <UserAvatar
                          userId={member.user.id}
                          name={member.user.name}
                          mobile={member.user.mobile}
                          hasAvatar={member.user.hasAvatar ?? false}
                          size="sm"
                        />
                        {member.user.name ?? member.user.mobile}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-ink-soft">
                      {ROLE_LABELS_FA[member.user.role]}
                    </td>
                    <td className="px-3 py-2">
                      <Badge>{CHAT_MEMBER_ROLE_LABELS_FA[member.role]}</Badge>
                    </td>
                    <td className="px-3 py-2">
                      {formatPersianDate(member.joinedAt)}
                    </td>
                    <td className="px-3 py-2">
                      {protectedMember ? (
                        <span
                          className="text-xs text-ink-soft"
                          title="مدیر عملیات و مدیر ارشد به‌صورت سیستمی در همه اتاق‌ها حضور دارند و قابل حذف نیستند."
                        >
                          حذف غیرمجاز
                        </span>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          variant="danger"
                          disabled={
                            removingId === member.userId || !roomIsActive
                          }
                          onClick={() => requestRemove(member)}
                        >
                          {removingId === member.userId
                            ? "در حال حذف…"
                            : "حذف"}
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmDialog
        open={pendingRemove != null}
        onClose={() => {
          if (!removingId) setPendingRemove(null);
        }}
        message={pendingRemove?.message ?? ""}
        confirmLabel="حذف"
        tone="destructive"
        loading={Boolean(removingId)}
        onConfirm={() => void onRemoveConfirmed()}
      />
    </section>
  );
}
