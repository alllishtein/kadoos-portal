import { redirect } from "next/navigation";
import { headers } from "next/headers";

import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { SheetFrame } from "@/components/ui/sheet-frame";
import { ROLE_LABELS_FA } from "@/lib/constants/roles";
import { getCurrentUser } from "@/lib/auth/session";
import { getLicenseSnapshot } from "@/lib/services/licensing";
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

  const licenseSnapshot = await getLicenseSnapshot();
  const headerList = await headers();
  const pathname = headerList.get("x-pathname") ?? "/";

  if (
    user.role === "SUPER_ADMIN" &&
    !licenseSnapshot.active &&
    !pathname.startsWith("/admin/license")
  ) {
    redirect("/admin/license");
  }

  const { name, mobile, role, id } = user;
  const roleLabel = ROLE_LABELS_FA[role] ?? role;
  const unreadCount = await getUnreadCountForRequest(id);

  return (
    <div className="min-h-screen bg-paper-dim p-2 sm:p-4">
      <SheetFrame sheetNo="APP" projectCode="KDS-PORTAL" className="mx-auto max-w-7xl">
        <div className="flex min-h-[calc(100vh-3rem)] flex-col md:flex-row">
          <AppSidebar role={role} licenseSnapshot={licenseSnapshot} />
          <div className="flex min-w-0 flex-1 flex-col">
            <AppHeader
              name={name}
              mobile={mobile}
              roleLabel={roleLabel}
              unreadCount={unreadCount}
            />
            <main className="flex-1 px-4 py-5 sm:px-6">{children}</main>
          </div>
        </div>
      </SheetFrame>
    </div>
  );
}
