import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { AppBottomNav } from "@/components/layout/app-bottom-nav";
import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { SheetFrame } from "@/components/ui/sheet-frame";
import { resolveSiteFeatureForPath } from "@/lib/constants/site-feature-routes";
import { ROLE_LABELS_FA } from "@/lib/constants/roles";
import { SITE_FEATURE_KEYS } from "@/lib/constants/site-features";
import { SITE_FEATURE_PATHNAME_HEADER } from "@/lib/auth/site-feature-gate";
import { getCurrentUser } from "@/lib/auth/session";
import { resolvePermissionSet } from "@/lib/auth/permissions/resolve";
import { canAccessWebsiteCmsAsync } from "@/lib/services/website/permissions";
import { getMessengerUnreadCountForRequest } from "@/lib/services/messenger/request-cache";
import { getEnabledSiteFeatures } from "@/lib/services/site-features";
import { getUnreadCountForRequest } from "@/lib/services/notifications/request-cache";

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { name, mobile, role, id, appRoleId, hasAvatar } = user;
  const roleLabel = ROLE_LABELS_FA[role] ?? role;
  const permissions = [
    ...(await resolvePermissionSet({ id, role, appRoleId })),
  ];
  const isSuperAdmin = role === "SUPER_ADMIN";
  const websiteCmsAccess = await canAccessWebsiteCmsAsync({
    id,
    role,
    appRoleId,
  });
  const enabledFeatures = isSuperAdmin
    ? [...SITE_FEATURE_KEYS]
    : [...(await getEnabledSiteFeatures())];
  const pathname =
    (await headers()).get(SITE_FEATURE_PATHNAME_HEADER) ?? "";
  const requiredFeature = resolveSiteFeatureForPath(pathname);
  if (
    requiredFeature &&
    !isSuperAdmin &&
    !enabledFeatures.includes(requiredFeature)
  ) {
    redirect("/dashboard");
  }
  const unreadCount = await getUnreadCountForRequest(id);
  const messengerUnreadCount = permissions.includes("messenger.read")
    ? await getMessengerUnreadCountForRequest(id)
    : 0;

  return (
    <div className="app-shell min-h-screen bg-paper-dim p-2 sm:p-4">
      <SheetFrame sheetNo="APP" projectCode="KDS-PORTAL" className="mx-auto max-w-7xl">
        <div className="flex min-h-[calc(100vh-3rem)] flex-col md:flex-row">
          <AppSidebar
            permissions={permissions}
            enabledFeatures={enabledFeatures}
            isSuperAdmin={isSuperAdmin}
            websiteCmsAccess={websiteCmsAccess}
            messengerUnreadCount={messengerUnreadCount}
          />
          <div className="flex min-w-0 flex-1 flex-col">
            <AppHeader
              userId={id}
              name={name}
              mobile={mobile}
              roleLabel={roleLabel}
              hasAvatar={hasAvatar}
              unreadCount={unreadCount}
            />
            <main className="flex-1 px-4 py-5 pb-[calc(4.75rem+var(--safe-area-bottom))] sm:px-6 md:pb-5">
              {children}
            </main>
          </div>
        </div>
      </SheetFrame>
      <AppBottomNav
        permissions={permissions}
        enabledFeatures={enabledFeatures}
        isSuperAdmin={isSuperAdmin}
        websiteCmsAccess={websiteCmsAccess}
        messengerUnreadCount={messengerUnreadCount}
        notificationUnreadCount={unreadCount}
      />
    </div>
  );
}
