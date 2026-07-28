import Link from "next/link";

import { logoutAction } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/ui/user-avatar";

type UserMenuProps = {
  userId: string;
  name?: string | null;
  mobile: string;
  roleLabel: string;
  hasAvatar?: boolean;
};

export function UserMenu({
  userId,
  name,
  mobile,
  roleLabel,
  hasAvatar = false,
}: UserMenuProps) {
  return (
    <div className="flex items-center gap-3 border border-ink/20 bg-paper-dim/40 px-3 py-2">
      <UserAvatar
        userId={userId}
        name={name}
        mobile={mobile}
        hasAvatar={hasAvatar}
        size="sm"
      />
      <div className="min-w-0 text-start">
        <p className="truncate text-sm font-medium text-ink">
          {name?.trim() || "کاربر"}
        </p>
        <p className="font-mono text-[11px] text-ink-soft" data-latin-nums="true" dir="ltr">
          {mobile}
        </p>
        <p className="text-[11px] text-ink-soft">{roleLabel}</p>
        <div className="mt-1 flex flex-wrap gap-2 text-[11px]">
          <Link
            href="/profile"
            className="text-ink underline-offset-2 hover:underline"
          >
            پروفایل
          </Link>
          <Link
            href="/profile/activity"
            className="text-ink underline-offset-2 hover:underline"
          >
            فعالیت‌ها
          </Link>
        </div>
      </div>
      <form action={logoutAction}>
        <Button type="submit" variant="secondary" size="sm">
          خروج
        </Button>
      </form>
    </div>
  );
}
