import type { MetadataRoute } from "next";

import { isWebsiteMaintenanceEnvEnabled } from "@/lib/website/maintenance-env";
import { getWebsiteOrigin, toAbsoluteUrl } from "@/lib/website/seo";

/**
 * Robots rules for public site + keep ERP/admin out of casual crawling hints.
 */
export default function robots(): MetadataRoute.Robots {
  const origin = getWebsiteOrigin();
  let host: string | undefined;
  try {
    host = new URL(origin).host;
  } catch {
    host = undefined;
  }

  if (isWebsiteMaintenanceEnvEnabled()) {
    return {
      rules: [{ userAgent: "*", disallow: "/" }],
      sitemap: toAbsoluteUrl("/sitemap.xml"),
      host,
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/admin/",
          "/dashboard",
          "/tickets",
          "/notifications",
          "/payroll",
          "/profile/",
          "/search",
          "/login",
        ],
      },
    ],
    sitemap: toAbsoluteUrl("/sitemap.xml"),
    host,
  };
}
