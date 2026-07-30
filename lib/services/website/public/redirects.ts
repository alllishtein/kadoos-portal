import { unstable_cache } from "next/cache";

import { prisma } from "@/lib/db/prisma";

import { notDeleted } from "../repository";

export const WEBSITE_REDIRECTS_TAG = "website-redirects";

export type PublicWebsiteRedirect = {
  fromPath: string;
  toPath: string;
  statusCode: number;
};

export const getPublicWebsiteRedirects = unstable_cache(
  async (): Promise<PublicWebsiteRedirect[]> => {
    return prisma.websiteRedirect.findMany({
      where: {
        ...notDeleted,
        isActive: true,
      },
      select: {
        fromPath: true,
        toPath: true,
        statusCode: true,
      },
      orderBy: { fromPath: "asc" },
    });
  },
  ["website-redirects"],
  { revalidate: 60, tags: [WEBSITE_REDIRECTS_TAG] },
);

export function findWebsiteRedirectForPath(
  pathname: string,
  rules: PublicWebsiteRedirect[],
): PublicWebsiteRedirect | null {
  return rules.find((rule) => rule.fromPath === pathname) ?? null;
}
