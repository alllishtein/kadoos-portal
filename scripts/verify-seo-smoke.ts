/**
 * Website SEO smoke checks — regression guard for SEO Hardening M0–M3.
 *
 * Assumes a local production server is already running:
 *   npm run build && npm run start
 *   # or against another origin:
 *   SEO_SMOKE_BASE=http://127.0.0.1:3000 npx tsx scripts/verify-seo-smoke.ts
 *
 * Exit 0 = all checks pass; non-zero = at least one failure (CI-capable).
 * Not wired into CI in this milestone.
 */
import "dotenv/config";

const BASE = (process.env.SEO_SMOKE_BASE || "http://127.0.0.1:3000").replace(
  /\/$/,
  "",
);

type RobotsExpect = "index, follow" | "noindex, follow";

type PageCheck = {
  path: string;
  label: string;
  robots: RobotsExpect;
  /** Expect BreadcrumbList / any JSON-LD (home may only have Org/WebSite). */
  requireJsonLd: boolean;
  /** Canonical path; defaults to `path`. */
  canonicalPath?: string;
};

const PAGES: PageCheck[] = [
  {
    path: "/",
    label: "home",
    robots: "index, follow",
    requireJsonLd: true,
    canonicalPath: "/",
  },
  {
    path: "/services/epc-projects",
    label: "service-detail",
    robots: "index, follow",
    requireJsonLd: true,
  },
  {
    path: "/projects/industrial-complex-north",
    label: "project-detail",
    robots: "index, follow",
    requireJsonLd: true,
  },
  {
    path: "/blog/industrial-shed-design-guide",
    label: "blog-article",
    robots: "index, follow",
    requireJsonLd: true,
  },
  {
    path: "/favorites",
    label: "cx-favorites",
    robots: "noindex, follow",
    requireJsonLd: false,
  },
  {
    path: "/services/compare",
    label: "cx-compare",
    robots: "noindex, follow",
    requireJsonLd: false,
  },
  {
    path: "/site-search",
    label: "cx-site-search",
    robots: "noindex, follow",
    requireJsonLd: true,
  },
];

async function discoverNewsArticlePath(): Promise<string | null> {
  try {
    const res = await fetchRaw("/news");
    if (res.status !== 200) return null;
    const m = res.body.match(/href="(\/news\/[^"#?]+)"/);
    return m?.[1] ?? null;
  } catch {
    return null;
  }
}

type Row = {
  check: string;
  status: "PASS" | "FAIL";
  detail: string;
};

const rows: Row[] = [];

function pass(check: string, detail: string) {
  rows.push({ check, status: "PASS", detail });
}

function fail(check: string, detail: string) {
  rows.push({ check, status: "FAIL", detail });
}

function pick(html: string, re: RegExp): string | null {
  const m = html.match(re);
  return m ? m[1] : null;
}

function normalizeRobots(value: string | null): string | null {
  if (!value) return null;
  return value
    .split(",")
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean)
    .join(", ");
}

function expectedRobotsNormalized(expect: RobotsExpect): string {
  return expect.toLowerCase();
}

function canonicalMatches(href: string | null, expectedPath: string): boolean {
  if (!href) return false;
  try {
    const url = new URL(href, BASE);
    const got = url.pathname.replace(/\/$/, "") || "/";
    const want = expectedPath.replace(/\/$/, "") || "/";
    return got === want;
  } catch {
    return false;
  }
}

function extractJsonLd(html: string): unknown[] {
  const blocks: unknown[] = [];
  const re =
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    try {
      blocks.push(JSON.parse(m[1]));
    } catch {
      blocks.push({ __parseError: true });
    }
  }
  return blocks;
}

async function fetchRaw(
  path: string,
  init?: RequestInit,
): Promise<{ status: number; headers: Headers; body: string; redirectedTo?: string }> {
  const res = await fetch(`${BASE}${path}`, {
    redirect: "manual",
    headers: { Cookie: "", ...(init?.headers ?? {}) },
    ...init,
  });
  const location = res.headers.get("location") ?? undefined;
  if (res.status >= 300 && res.status < 400) {
    return {
      status: res.status,
      headers: res.headers,
      body: "",
      redirectedTo: location,
    };
  }
  const body = await res.text();
  return { status: res.status, headers: res.headers, body };
}

async function checkCrawlFile(
  path: "/robots.txt" | "/sitemap.xml",
  expectTypePrefix: string,
) {
  const label = `crawl:${path}`;
  try {
    const res = await fetchRaw(path);
    if (res.status !== 200) {
      fail(
        label,
        `expected 200, got ${res.status}${res.redirectedTo ? ` → ${res.redirectedTo}` : ""}`,
      );
      return;
    }
    const ct = (res.headers.get("content-type") || "").toLowerCase();
    if (!ct.includes(expectTypePrefix)) {
      fail(label, `content-type="${ct}" (want contains "${expectTypePrefix}")`);
      return;
    }
    if (!res.body.trim()) {
      fail(label, "empty body");
      return;
    }
    pass(label, `${res.status} ${ct.split(";")[0]}`);
  } catch (error) {
    fail(label, error instanceof Error ? error.message : String(error));
  }
}

async function checkPage(page: PageCheck) {
  const label = `page:${page.label}`;
  try {
    const res = await fetchRaw(page.path);
    if (res.status !== 200) {
      fail(
        label,
        `status ${res.status}${res.redirectedTo ? ` → ${res.redirectedTo}` : ""}`,
      );
      return;
    }

    const html = res.body;
    const title = pick(html, /<title>([^<]*)<\/title>/i);
    const description = pick(html, /name="description" content="([^"]*)"/i);
    const canonical = pick(html, /rel="canonical" href="([^"]*)"/i);
    const robots = pick(html, /name="robots" content="([^"]*)"/i);
    const ogImage = pick(html, /property="og:image(?::url)?" content="([^"]*)"/i);
    const jsonLd = extractJsonLd(html);
    const wantCanonical = page.canonicalPath ?? page.path;

    const issues: string[] = [];

    if (!title?.trim()) issues.push("empty <title>");
    if (!description?.trim()) issues.push("empty description");
    if (!canonicalMatches(canonical, wantCanonical)) {
      issues.push(`canonical="${canonical}" want path ${wantCanonical}`);
    }
    if (
      normalizeRobots(robots) !== expectedRobotsNormalized(page.robots)
    ) {
      issues.push(`robots="${robots}" want "${page.robots}"`);
    }
    if (!ogImage?.trim()) {
      issues.push("missing og:image");
    } else if (
      !ogImage.includes("/og/default-og.png") &&
      !ogImage.includes("/api/website/media/") &&
      !ogImage.includes("/blog/") &&
      !ogImage.includes("/home/") &&
      !ogImage.includes("/brand/")
    ) {
      // Still accept absolute URLs under our origin — soft note only if empty path
      try {
        const u = new URL(ogImage);
        if (!u.pathname) issues.push(`og:image odd: ${ogImage}`);
      } catch {
        issues.push(`og:image not a URL: ${ogImage}`);
      }
    }

    if (page.requireJsonLd) {
      if (jsonLd.length === 0) {
        issues.push("no JSON-LD");
      } else if (jsonLd.some((b) => (b as { __parseError?: boolean }).__parseError)) {
        issues.push("invalid JSON-LD JSON");
      }
    }

    if (issues.length) {
      fail(label, issues.join("; "));
    } else {
      pass(
        label,
        `200 · robots=${robots} · og + meta ok · jsonLd=${jsonLd.length}`,
      );
    }
  } catch (error) {
    fail(label, error instanceof Error ? error.message : String(error));
  }
}

function printTable() {
  const checkWidth = Math.max(
    12,
    ...rows.map((r) => r.check.length),
  );
  const statusWidth = 5;
  console.log("");
  console.log(
    `${"CHECK".padEnd(checkWidth)}  ${"STATUS".padEnd(statusWidth)}  DETAIL`,
  );
  console.log(
    `${"-".repeat(checkWidth)}  ${"-".repeat(statusWidth)}  ${"-".repeat(40)}`,
  );
  for (const row of rows) {
    console.log(
      `${row.check.padEnd(checkWidth)}  ${row.status.padEnd(statusWidth)}  ${row.detail}`,
    );
  }
  const failed = rows.filter((r) => r.status === "FAIL").length;
  const passed = rows.filter((r) => r.status === "PASS").length;
  console.log("");
  console.log(`Summary: ${passed} PASS · ${failed} FAIL · base=${BASE}`);
}

async function main() {
  console.log(`SEO smoke → ${BASE}`);
  console.log(
    "Prerequisite: local server (prefer `npm run build && npm run start`).",
  );

  // Quick reachability
  try {
    const probe = await fetchRaw("/");
    if (probe.status >= 300 && probe.status < 400) {
      fail(
        "reachability",
        `home redirected ${probe.status} → ${probe.redirectedTo}`,
      );
      printTable();
      process.exit(1);
    }
    if (probe.status !== 200) {
      fail("reachability", `home status ${probe.status}`);
      printTable();
      process.exit(1);
    }
    pass("reachability", "home 200");
  } catch (error) {
    fail(
      "reachability",
      `${error instanceof Error ? error.message : String(error)} — is the server up?`,
    );
    printTable();
    process.exit(1);
  }

  await checkCrawlFile("/robots.txt", "text/plain");
  await checkCrawlFile("/sitemap.xml", "xml");

  const newsPath = await discoverNewsArticlePath();
  if (newsPath) {
    PAGES.splice(4, 0, {
      path: newsPath,
      label: "news-article",
      robots: "index, follow",
      requireJsonLd: true,
    });
    pass("discover:news-article", newsPath);
  } else {
    fail("discover:news-article", "no /news/{slug} link found on /news");
  }

  for (const page of PAGES) {
    await checkPage(page);
  }

  printTable();
  const failed = rows.some((r) => r.status === "FAIL");
  process.exit(failed ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
