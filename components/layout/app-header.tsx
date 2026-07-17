import { NotificationBell } from "@/components/notifications/notification-bell";
import { SearchPalette } from "@/components/search/search-palette";
import { TitleBlock } from "@/components/ui/title-block";

import { UserMenu } from "./user-menu";

type AppHeaderProps = {
  name?: string | null;
  mobile: string;
  roleLabel: string;
  unreadCount: number;
};

export function AppHeader({
  name,
  mobile,
  roleLabel,
  unreadCount,
}: AppHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/15 px-4 py-3 sm:px-6">
      <div>
        <p className="font-mono text-[10px] tracking-widest text-line" data-latin-nums="true">
          {"// WORKSPACE"}
        </p>
        <h1 className="text-base font-bold text-ink sm:text-lg">فضای کاری</h1>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <TitleBlock sheetNo="APP" projectCode="KDS-PORTAL" className="hidden sm:block" />
        <SearchPalette />
        <NotificationBell initialCount={unreadCount} />
        <UserMenu name={name} mobile={mobile} roleLabel={roleLabel} />
      </div>
    </header>
  );
}
