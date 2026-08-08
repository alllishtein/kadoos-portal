/**
 * Public navigation / footer menus from CMS Menu Builder.
 * Falls back to lib/website/nav.ts when menus empty or missing.
 */

import { prisma } from "@/lib/db/prisma";
import {
  COMPANY_NAME_FA,
  normalizeCompanyBrandFa,
} from "@/lib/brand/constants";
import type { WebsiteNavLink } from "@/lib/website/nav";
import {
  WEBSITE_FOOTER_COMPANY,
  WEBSITE_FOOTER_CONNECT,
  WEBSITE_FOOTER_CONTENT,
  WEBSITE_MORE_NAV,
  WEBSITE_PRIMARY_NAV,
} from "@/lib/website/nav";
import { getWebsiteSettingJson } from "./resolve";

export type PublicNavLink = WebsiteNavLink & {
  isExternal?: boolean;
};

export type PublicNavigation = {
  primary: PublicNavLink[];
  more: PublicNavLink[];
  source: "cms" | "static";
};

export type PublicFooterMenus = {
  company: PublicNavLink[];
  content: PublicNavLink[];
  connect: PublicNavLink[];
  socialLinks: Record<string, string>;
  copyright: string;
  companyName: string;
  source: "cms" | "static";
};

function mapItems(
  items: {
    label: string;
    href: string;
    isExternal: boolean;
    sortOrder: number;
    parentId: string | null;
  }[],
): PublicNavLink[] {
  return items
    .filter((item) => !item.parentId)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((item) => ({
      href: item.href,
      label: item.label,
      isExternal: item.isExternal,
    }));
}

async function loadMenuItems(location: "HEADER" | "FOOTER_COMPANY" | "FOOTER_CONTENT" | "FOOTER_CONNECT") {
  const menu = await prisma.websiteMenu.findUnique({
    where: { location },
    include: {
      items: {
        where: { deletedAt: null, isVisible: true },
        orderBy: { sortOrder: "asc" },
        select: {
          label: true,
          href: true,
          isExternal: true,
          sortOrder: true,
          parentId: true,
        },
      },
    },
  });
  return menu?.items ?? [];
}

export async function getPublicNavigation(): Promise<PublicNavigation> {
  const items = await loadMenuItems("HEADER");
  if (items.length === 0) {
    return {
      primary: WEBSITE_PRIMARY_NAV,
      more: WEBSITE_MORE_NAV,
      source: "static",
    };
  }

  const top = mapItems(items);
  // Convention: sortOrder < 10 → primary; >= 10 → more (seeded by bootstrap).
  const primary = top.filter((_, index) => {
    const item = items.filter((row) => !row.parentId).sort((a, b) => a.sortOrder - b.sortOrder)[index];
    return (item?.sortOrder ?? index) < 10;
  });
  const more = top.filter((_, index) => {
    const item = items.filter((row) => !row.parentId).sort((a, b) => a.sortOrder - b.sortOrder)[index];
    return (item?.sortOrder ?? index) >= 10;
  });

  return {
    primary: primary.length > 0 ? primary : top,
    more: more.length > 0 ? more : [],
    source: "cms",
  };
}

export async function getPublicFooterMenus(): Promise<PublicFooterMenus> {
  const [companyItems, contentItems, connectItems, socialLinks, copyright, companyName] =
    await Promise.all([
      loadMenuItems("FOOTER_COMPANY"),
      loadMenuItems("FOOTER_CONTENT"),
      loadMenuItems("FOOTER_CONNECT"),
      getWebsiteSettingJson<Record<string, string>>("socialLinks", {}),
      getWebsiteSettingJson<string>("footerCopyright", `© ${COMPANY_NAME_FA}`),
      getWebsiteSettingJson<string>("companyName", COMPANY_NAME_FA),
    ]);

  const company = mapItems(companyItems);
  const content = mapItems(contentItems);
  const connect = mapItems(connectItems);
  const hasCms = company.length + content.length + connect.length > 0;

  const copyrightRaw =
    typeof copyright === "string" ? copyright : `© ${COMPANY_NAME_FA}`;
  const companyNameRaw =
    typeof companyName === "string" ? companyName : COMPANY_NAME_FA;

  return {
    company: company.length > 0 ? company : WEBSITE_FOOTER_COMPANY,
    content: content.length > 0 ? content : WEBSITE_FOOTER_CONTENT,
    connect: connect.length > 0 ? connect : WEBSITE_FOOTER_CONNECT,
    socialLinks,
    copyright: normalizeCompanyBrandFa(copyrightRaw),
    companyName: normalizeCompanyBrandFa(companyNameRaw),
    source: hasCms ? "cms" : "static",
  };
}
