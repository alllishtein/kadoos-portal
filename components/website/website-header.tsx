"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { logoutAction } from "@/lib/actions/auth";
import type { PublicNavLink } from "@/lib/services/website/menu-loader";
import {
  WEBSITE_MORE_NAV,
  WEBSITE_PRIMARY_NAV,
} from "@/lib/website/nav";
import { cn } from "@/lib/utils/cn";

import { WebsiteButton } from "./website-button";
import { WebsiteContainer } from "./website-container";

export type WebsiteHeaderUser = {
  name?: string | null;
  mobile: string;
};

type WebsiteHeaderProps = {
  user: WebsiteHeaderUser | null;
  cmsAdminHref?: string | null;
  primaryNav?: PublicNavLink[];
  moreNav?: PublicNavLink[];
};

function isActivePath(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Marketing header: brand, desktop nav, search, cooperate, login/portal, mobile drawer.
 */
export function WebsiteHeader({
  user,
  cmsAdminHref = null,
  primaryNav = WEBSITE_PRIMARY_NAV,
  moreNav = WEBSITE_MORE_NAV,
}: WebsiteHeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const menuId = useId();

  const PRIMARY_NAV = primaryNav;
  const MORE_NAV = moreNav;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  const closeMenus = () => {
    setMenuOpen(false);
    setMoreOpen(false);
  };
  return (
    <header
      className="website-header sticky top-0 z-50 border-b border-ink/10 bg-paper/90"
      data-scrolled={scrolled ? "true" : "false"}
    >
      <WebsiteContainer className="flex items-center justify-between gap-4 py-3 lg:py-4">
        <div className="min-w-0">
          <p className="website-eyebrow text-line" data-latin-nums="true">
            {"// KADOOS ENG"}
          </p>
          <Link href="/" className="block truncate text-base font-bold text-ink sm:text-lg">
            گروه مهندسین کادوس
          </Link>
        </div>

        <nav aria-label="منوی اصلی" className="hidden items-center gap-1 lg:flex">
          {PRIMARY_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "website-nav-link px-2.5 py-1.5 text-sm text-ink-soft hover:text-ink",
                isActivePath(pathname, item.href) && "text-ink",
              )}
              aria-current={isActivePath(pathname, item.href) ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}

          <div className="relative">
            <button
              type="button"
              className="website-nav-link px-2.5 py-1.5 text-sm text-ink-soft hover:text-ink"
              aria-expanded={moreOpen}
              aria-haspopup="menu"
              onClick={() => setMoreOpen((open) => !open)}
            >
              بیشتر
            </button>
            {moreOpen ? (
              <div
                role="menu"
                className="absolute end-0 top-full z-50 mt-2 min-w-48 border border-ink/15 bg-paper p-2 shadow-sm"
              >
                {MORE_NAV.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    role="menuitem"
                    className={cn(
                      "block px-3 py-2 text-sm text-ink-soft hover:bg-paper-dim hover:text-ink",
                      isActivePath(pathname, item.href) && "bg-paper-dim text-ink",
                    )}
                    onClick={closeMenus}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/site-search"
            className="hidden h-10 w-10 items-center justify-center border border-ink/20 text-ink hover:bg-paper-dim sm:inline-flex"
            aria-label="جستجو"
            onClick={closeMenus}
          >
            <SearchIcon />
          </Link>

          <Link
            href="/favorites"
            className="hidden text-sm text-ink-soft hover:text-ink md:inline"
            onClick={closeMenus}
          >
            علاقه‌مندی‌ها
          </Link>

          <Link
            href="/careers"
            className="hidden text-sm text-ink-soft hover:text-ink md:inline"
          >
            همکاری با ما
          </Link>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              {cmsAdminHref ? (
                <WebsiteButton href={cmsAdminHref} variant="ghost" size="sm">
                  مدیریت وب‌سایت
                </WebsiteButton>
              ) : null}
              <WebsiteButton href="/dashboard" variant="portal" size="sm">
                پرتال
              </WebsiteButton>
              <form action={logoutAction}>
                <WebsiteButton type="submit" variant="ghost" size="sm">
                  خروج
                </WebsiteButton>
              </form>
            </div>
          ) : (
            <WebsiteButton
              href="/login"
              variant="portal"
              size="sm"
              className="hidden sm:inline-flex"
            >
              ورود
            </WebsiteButton>
          )}

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center border border-ink/20 text-ink hover:bg-paper-dim lg:hidden"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? "بستن منو" : "باز کردن منو"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </WebsiteContainer>

      {menuOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-blueprint/40 lg:hidden"
          aria-label="بستن منو"
          onClick={() => setMenuOpen(false)}
        />
      ) : null}

      <div
        id={menuId}
        className={cn(
          "fixed inset-y-0 start-0 z-50 flex w-[min(100%,20rem)] flex-col border-e border-ink/15 bg-paper transition-transform duration-[var(--motion-med)] lg:hidden",
          menuOpen ? "translate-x-0" : "pointer-events-none rtl:translate-x-full ltr:-translate-x-full",
        )}
        aria-hidden={!menuOpen}
      >
        <div className="flex items-center justify-between border-b border-ink/10 px-4 py-4">
          <p className="font-bold text-ink">منو</p>
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center border border-ink/20"
            aria-label="بستن منو"
            onClick={() => setMenuOpen(false)}
          >
            <CloseIcon />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-3" aria-label="منوی موبایل">
          <MobileLink href="/" label="خانه" pathname={pathname} onNavigate={closeMenus} />
          {[...PRIMARY_NAV, ...MORE_NAV].map((item) => (
            <MobileLink
              key={item.href}
              href={item.href}
              label={item.label}
              pathname={pathname}
              onNavigate={closeMenus}
            />
          ))}
          <MobileLink href="/site-search" label="جستجو" pathname={pathname} onNavigate={closeMenus} />
          <MobileLink href="/favorites" label="علاقه‌مندی‌ها" pathname={pathname} onNavigate={closeMenus} />
        </nav>

        <div className="space-y-2 border-t border-ink/10 p-4">
          <WebsiteButton href="/careers" variant="signal" className="w-full">
            همکاری با ما
          </WebsiteButton>
          {user ? (
            <>
              {cmsAdminHref ? (
                <WebsiteButton href={cmsAdminHref} variant="ghost" className="w-full">
                  مدیریت وب‌سایت
                </WebsiteButton>
              ) : null}
              <WebsiteButton href="/dashboard" variant="portal" className="w-full">
                ورود به پرتال
              </WebsiteButton>
              <p className="website-caption px-1" dir="ltr">
                {user.name?.trim() || user.mobile}
              </p>
              <form action={logoutAction}>
                <WebsiteButton type="submit" variant="ghost" className="w-full">
                  خروج
                </WebsiteButton>
              </form>
            </>
          ) : (
            <WebsiteButton href="/login" variant="portal" className="w-full">
              ورود
            </WebsiteButton>
          )}
        </div>
      </div>
    </header>
  );
}

function MobileLink({
  href,
  label,
  pathname,
  onNavigate,
}: {
  href: string;
  label: string;
  pathname: string;
  onNavigate: () => void;
}) {
  const active = isActivePath(pathname, href);
  return (
    <Link
      href={href}
      className={cn(
        "block px-3 py-2.5 text-sm text-ink-soft hover:bg-paper-dim hover:text-ink",
        active && "bg-paper-dim font-medium text-ink",
      )}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
    >
      {label}
    </Link>
  );
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M16.5 16.5L21 21"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
