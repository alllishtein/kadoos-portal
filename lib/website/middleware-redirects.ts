import type { PublicWebsiteRedirect } from "@/lib/services/website/public/redirects";

type RedirectCache = {
  rules: PublicWebsiteRedirect[];
  expiresAt: number;
};

let redirectCache: RedirectCache | null = null;
const REDIRECT_CACHE_MS = 60_000;

export async function lookupWebsiteRedirect(
  pathname: string,
  origin: string,
): Promise<PublicWebsiteRedirect | null> {
  if (pathname === "/api/website/redirects") {
    return null;
  }

  const now = Date.now();
  if (!redirectCache || now >= redirectCache.expiresAt) {
    try {
      const response = await fetch(`${origin}/api/website/redirects`, {
        headers: { accept: "application/json" },
      });
      if (!response.ok) {
        return null;
      }
      const rules = (await response.json()) as PublicWebsiteRedirect[];
      redirectCache = {
        rules: Array.isArray(rules) ? rules : [],
        expiresAt: now + REDIRECT_CACHE_MS,
      };
    } catch {
      return null;
    }
  }

  return (
    redirectCache.rules.find((rule) => rule.fromPath === pathname) ?? null
  );
}
