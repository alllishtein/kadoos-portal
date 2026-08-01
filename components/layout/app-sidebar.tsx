"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { BackToWebsiteLink } from "@/components/layout/back-to-website-link";
import { CompanyLogo } from "@/components/brand/company-logo";
import { MessengerUnreadBadge } from "@/components/messenger/messenger-unread-badge";
import { APP_NAV_ITEMS } from "@/lib/constants/app-nav";
import { cn } from "@/lib/utils/cn";

type Props = {
  /** Permission keys resolved for the current session (ADR-037). */
  permissions: string[];
  /** Enabled site feature keys (SUPER_ADMIN sees all). */
  enabledFeatures: string[];
  isSuperAdmin?: boolean;
  /** Website CMS membership or RBAC website access (not role-only). */
  websiteCmsAccess?: boolean;
  messengerUnreadCount?: number;
};

export function AppSidebar({
  permissions,
  enabledFeatures,
  isSuperAdmin = false,
  websiteCmsAccess = false,
  messengerUnreadCount = 0,
}: Props) {
  const pathname = usePathname();
  const set = new Set(permissions);
  const features = new Set(enabledFeatures);

  return (
    <aside className="flex min-h-full w-full flex-col border-b border-ink/15 bg-paper md:w-60 md:border-b-0 md:border-e md:border-ink/15">
      <div className="border-b border-ink/15 px-4 py-4">
        <CompanyLogo href="/dashboard" showName imageClassName="h-10 sm:h-11" />
      </div>
      <nav className="flex flex-1 gap-1 overflow-x-auto p-2 md:flex-col md:overflow-visible md:p-3">
        {APP_NAV_ITEMS.map((item) => {
          if (item.superAdminOnly && !isSuperAdmin) {
            return null;
          }
          const roleAllowed =
            !item.anyOf || item.anyOf.some((key) => set.has(key));
          const websiteNavAllowed =
            item.href.startsWith("/admin/website") && websiteCmsAccess;
          const featureAllowed =
            isSuperAdmin || !item.feature || features.has(item.feature);
          const visible =
            item.enabled &&
            (item.superAdminOnly
              ? isSuperAdmin
              : roleAllowed || websiteNavAllowed) &&
            featureAllowed;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          if (!visible) {
            if (!item.enabled) {
              return (
                <span
                  key={item.href}
                  className="flex min-w-fit items-center justify-between gap-2 px-3 py-2 text-sm text-ink-soft/60"
                  title="به‌زودی"
                >
                  <span>{item.label}</span>
                  <span
                    className="font-mono text-[10px]"
                    data-latin-nums="true"
                  >
                    {item.code}
                  </span>
                </span>
              );
            }
            return null;
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-w-fit items-center justify-between gap-2 border px-3 py-2 text-sm transition-colors",
                active
                  ? "border-ink/30 bg-paper-dim font-medium text-ink"
                  : "border-transparent text-ink-soft hover:border-ink/15 hover:bg-paper-dim/60",
              )}
            >
              <span className="flex items-center gap-2">
                <span>{item.label}</span>
                {item.href === "/messenger" ? (
                  <MessengerUnreadBadge initialCount={messengerUnreadCount} />
                ) : null}
              </span>
              <span className="font-mono text-[10px]" data-latin-nums="true">
                {item.code}
              </span>
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-ink/15 p-3">
        <BackToWebsiteLink />
      </div>
    </aside>
  );
}
