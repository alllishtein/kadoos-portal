import Link from "next/link";

import { logoutAction } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";

type UserMenuProps = {
  name?: string | null;
  mobile: string;
  roleLabel: string;
};

export function UserMenu({ name, mobile, roleLabel }: UserMenuProps) {
  return (
    <div className="flex items-center gap-3 border border-ink/20 bg-paper-dim/40 px-3 py-2">
      <div className="min-w-0 text-start">
        <p className="truncate text-sm font-medium text-ink">
          {name?.trim() || "کاربر"}
        </p>
        <p className="font-mono text-[11px] text-ink-soft" data-latin-nums="true" dir="ltr">
          {mobile}
        </p>
        <p className="text-[11px] text-ink-soft">{roleLabel}</p>
        <Link
          href="/profile/activity"
          className="mt-1 inline-block text-[11px] text-ink underline-offset-2 hover:underline"
        >
          فعالیت‌های من
        </Link>
      </div>
      <form action={logoutAction}>
        <Button type="submit" variant="secondary" size="sm">
          خروج
        </Button>
      </form>
    </div>
  );
}
