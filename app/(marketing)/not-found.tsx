import { headers } from "next/headers";

import { WebsiteNotFoundView } from "@/components/website/website-not-found-view";
import { recordWebsiteNotFoundHit } from "@/lib/services/website/seo-console";

export default async function MarketingNotFound() {
  try {
    const h = await headers();
    const path =
      h.get("x-pathname") ||
      h.get("next-url") ||
      h.get("referer") ||
      "/unknown";
    const pathname =
      typeof path === "string" && path.startsWith("http")
        ? new URL(path).pathname
        : path;
    if (pathname.startsWith("/")) {
      await recordWebsiteNotFoundHit({
        path: pathname.slice(0, 500),
        referrer: h.get("referer"),
      });
    }
  } catch {
    // never block 404 UI
  }

  return <WebsiteNotFoundView />;
}
