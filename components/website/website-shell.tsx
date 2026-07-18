import type { ReactNode } from "react";

import { getCurrentUser } from "@/lib/auth/session";
import {
  getPublicFooterMenus,
  getPublicNavigation,
} from "@/lib/services/website/menu-loader";

import { WebsiteFooter } from "./website-footer";
import { WebsiteHeader } from "./website-header";

type WebsiteShellProps = {
  children: ReactNode;
};

/**
 * Shared marketing chrome for (marketing) and (public) route groups.
 * Menus resolve from CMS with static nav fallback.
 */
export async function WebsiteShell({ children }: WebsiteShellProps) {
  const user = await getCurrentUser();
  const [nav, footer] = await Promise.all([
    getPublicNavigation(),
    getPublicFooterMenus(),
  ]);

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
        primaryNav={nav.primary}
        moreNav={nav.more}
      />
      <main className="flex-1">{children}</main>
      <WebsiteFooter
        companyName={footer.companyName}
        copyright={footer.copyright}
        companyLinks={footer.company}
        contentLinks={footer.content}
        connectLinks={footer.connect}
        socialLinks={footer.socialLinks}
      />
    </div>
  );
}
