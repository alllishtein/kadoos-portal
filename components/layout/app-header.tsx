import { BackToWebsiteLink } from "@/components/layout/back-to-website-link";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { SearchPalette } from "@/components/search/search-palette";
import { TitleBlock } from "@/components/ui/title-block";

import { UserMenu } from "./user-menu";

type AppHeaderProps = {
  userId: string;
  name?: string | null;
  mobile: string;
  roleLabel: string;
  hasAvatar?: boolean;
  unreadCount: number;
};

export function AppHeader({
  userId,
  name,
  mobile,
  roleLabel,
  hasAvatar = false,
  unreadCount,
}: AppHeaderProps) {
  return (
    <header className="app-header-safe flex flex-wrap items-center justify-between gap-3 border-b border-ink/15 px-4 pb-3 sm:px-6">
      <div>
        <p className="font-mono text-[10px] tracking-widest text-line" data-latin-nums="true">
          {"// WORKSPACE"}
        </p>
        <h1 className="text-base font-bold text-ink sm:text-lg">فضای کاری</h1>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <BackToWebsiteLink variant="header" className="hidden sm:inline-flex" />
        <TitleBlock sheetNo="APP" projectCode="KDS-PORTAL" className="hidden sm:block" />
        <SearchPalette />
        <NotificationBell initialCount={unreadCount} />
        <UserMenu
          userId={userId}
          name={name}
          mobile={mobile}
          roleLabel={roleLabel}
          hasAvatar={hasAvatar}
        />
      </div>
    </header>
  );
}
