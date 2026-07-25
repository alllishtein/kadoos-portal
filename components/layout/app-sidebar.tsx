"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Role } from "@prisma/client";

import { APP_NAV_ITEMS } from "@/lib/navigation/app-nav-items";
import { cn } from "@/lib/utils/cn";
import type { LicenseSnapshot } from "@/lib/services/licensing";

type Props = {
  role: Role;
  licenseSnapshot: LicenseSnapshot;
};

export function AppSidebar({ role, licenseSnapshot }: Props) {
  const pathname = usePathname();
  const licensedSet = new Set(licenseSnapshot.modules);

  return (
    <aside className="flex w-full flex-col border-b border-ink/15 bg-paper md:w-60 md:border-b-0 md:border-e md:border-ink/15">
      <div className="border-b border-ink/15 px-4 py-4">
        <p className="font-mono text-[10px] tracking-widest text-line" data-latin-nums="true">
          {"// NAV"}
        </p>
        <p className="text-sm font-bold text-ink">پورتال کادوس</p>
      </div>
      <nav className="flex gap-1 overflow-x-auto p-2 md:flex-col md:overflow-visible md:p-3">
        {APP_NAV_ITEMS.map((item) => {
          const roleAllowed = !item.roles || item.roles.includes(role);
          const moduleLocked =
            item.licenseModule != null &&
            !licensedSet.has(item.licenseModule);
          const visible = item.enabled && roleAllowed && !moduleLocked;
          const showLockedBadge =
            item.enabled &&
            roleAllowed &&
            moduleLocked &&
            role === "SUPER_ADMIN";
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          if (showLockedBadge) {
            return (
              <Link
                key={item.href}
                href="/admin/license"
                className="flex min-w-fit items-center justify-between gap-2 border border-dashed border-ink/20 px-3 py-2 text-sm text-ink-soft/70"
                title="ماژول در مجوز فعلی فعال نیست"
              >
                <span className="flex items-center gap-1.5">
                  <span aria-hidden>🔒</span>
                  <span>{item.label} (قفل)</span>
                </span>
                <span className="font-mono text-[10px]" data-latin-nums="true">
                  {item.code}
                </span>
              </Link>
            );
          }

          if (!visible) {
            if (!item.enabled) {
              return (
                <span
                  key={item.href}
                  className="flex min-w-fit items-center justify-between gap-2 px-3 py-2 text-sm text-ink-soft/60"
                  title="به‌زودی"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-[10px]" data-latin-nums="true">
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
              <span>{item.label}</span>
              <span className="font-mono text-[10px]" data-latin-nums="true">
                {item.code}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
