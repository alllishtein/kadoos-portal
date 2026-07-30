import type { ReactNode } from "react";

import { getCurrentUser } from "@/lib/auth/session";
import { canAccessWebsiteCmsAsync } from "@/lib/services/website/permissions";
import { getWebsiteMaintenanceState } from "@/lib/services/website/maintenance";
import {
  getPublicFooterMenus,
  getPublicNavigation,
} from "@/lib/services/website/menu-loader";
import { listActiveAnnouncements } from "@/lib/services/website/announcements";

import { WebsiteAnalyticsBeacon } from "./website-analytics-beacon";
import { WebsiteAnnouncementBanner } from "./website-announcement-banner";
import { WebsiteContextualCta } from "./website-contextual-cta";
import { WebsiteFooter } from "./website-footer";
import { WebsiteHeader } from "./website-header";
import { WebsiteMaintenanceView } from "./website-maintenance-view";
import { WebsiteSkipLink } from "./website-skip-link";
import { WebsiteSupportWidget } from "./website-support-widget";

type WebsiteShellProps = {
  children: ReactNode;
};

/**
 * Shared marketing chrome for (marketing) and (public) route groups.
 * Menus resolve from CMS with static nav fallback.
 */
export async function WebsiteShell({ children }: WebsiteShellProps) {
  const user = await getCurrentUser();
  const websiteCmsAccess =
    user != null
      ? await canAccessWebsiteCmsAsync({
          id: user.id,
          role: user.role,
          appRoleId: user.appRoleId,
        })
      : false;
  const bypassMaintenance = websiteCmsAccess;
  const cmsAdminHref = websiteCmsAccess ? "/admin/website" : null;

  const [nav, footer, maintenance, announcements] = await Promise.all([
    getPublicNavigation(),
    getPublicFooterMenus(),
    getWebsiteMaintenanceState(),
    listActiveAnnouncements("fa"),
  ]);

  const showMaintenance = maintenance.enabled && !bypassMaintenance;

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <WebsiteSkipLink />
      {!showMaintenance ? (
        <WebsiteAnnouncementBanner announcements={announcements} />
      ) : null}
      {!showMaintenance ? <WebsiteAnalyticsBeacon /> : null}
      <WebsiteHeader
        user={
          user
            ? {
                name: user.name,
                mobile: user.mobile,
              }
            : null
        }
        cmsAdminHref={cmsAdminHref}
        primaryNav={nav.primary}
        moreNav={nav.more}
      />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {showMaintenance ? (
          <WebsiteMaintenanceView message={maintenance.message} />
        ) : (
          children
        )}
      </main>
      {!showMaintenance ? <WebsiteContextualCta /> : null}
      {!showMaintenance ? (
        <WebsiteFooter
          companyName={footer.companyName}
          copyright={footer.copyright}
          companyLinks={footer.company}
          contentLinks={footer.content}
          connectLinks={footer.connect}
          socialLinks={footer.socialLinks}
        />
      ) : null}
      {!showMaintenance ? (
        <WebsiteSupportWidget
          initialUser={
            user
              ? {
                  name: user.name,
                  mobile: user.mobile,
                }
              : null
          }
        />
      ) : null}
    </div>
  );
}
