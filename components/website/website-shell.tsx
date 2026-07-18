import type { ReactNode } from "react";

import { getCurrentUser } from "@/lib/auth/session";

import { WebsiteFooter } from "./website-footer";
import { WebsiteHeader } from "./website-header";

type WebsiteShellProps = {
  children: ReactNode;
};

/**
 * Shared marketing chrome for (marketing) and (public) route groups.
 * Does not mount the ERP sidebar.
 */
export async function WebsiteShell({ children }: WebsiteShellProps) {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <WebsiteHeader
        user={
          user
            ? {
                name: user.name,
                mobile: user.mobile,
              }
            : null
        }
      />
      <main className="flex-1">{children}</main>
      <WebsiteFooter />
    </div>
  );
}
