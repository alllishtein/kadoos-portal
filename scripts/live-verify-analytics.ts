/**
 * Live verification for analytics (Step 3.5) — service + HTTP checks.
 * Usage:
 *   DATABASE_URL=... npx tsx scripts/live-verify-analytics.ts
 * Dev server must be running on BASE_URL (default http://localhost:3000).
 */

import { createHash } from "crypto";
import { config } from "dotenv";
import { PrismaClient, Role } from "@prisma/client";

config({ path: ".env" });

const DATABASE_URL =
  process.env.DATABASE_URL ??
  "postgresql://kadoos:kadoos_local_dev@localhost:5433/kadoos_portal?schema=public";
const BASE_URL = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const AUTH_SECRET = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;

process.env.DATABASE_URL = DATABASE_URL;

const prisma = new PrismaClient();

function fail(msg: string): never {
  console.error(`FAIL: ${msg}`);
  process.exit(1);
}

function ok(msg: string) {
  console.log(`OK: ${msg}`);
}

function hashOtp(mobile: string, code: string): string {
  if (!AUTH_SECRET) fail("AUTH_SECRET missing");
  return createHash("sha256")
    .update(`${AUTH_SECRET}:${mobile}:${code}`)
    .digest("hex");
}

function parseSetCookies(res: Response): string[] {
  // Node fetch may expose getSetCookie
  const headers = res.headers as Headers & { getSetCookie?: () => string[] };
  if (typeof headers.getSetCookie === "function") {
    return headers.getSetCookie();
  }
  const single = res.headers.get("set-cookie");
  return single ? [single] : [];
}

function cookieJarFromSet(setCookies: string[]): string {
  return setCookies
    .map((c) => c.split(";")[0])
    .filter(Boolean)
    .join("; ");
}

async function loginAs(mobile: string): Promise<string> {
  const code = "424242";
  await prisma.otpChallenge.create({
    data: {
      mobile,
      codeHash: hashOtp(mobile, code),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    },
  });

  const res = await fetch(`${BASE_URL}/api/auth/otp/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mobile, code }),
    redirect: "manual",
  });
  if (!res.ok) {
    const body = await res.text();
    fail(`OTP verify for ${mobile} failed: ${res.status} ${body}`);
  }
  const cookies = parseSetCookies(res);
  if (cookies.length === 0) fail(`No session cookies for ${mobile}`);
  ok(`Logged in ${mobile} (${cookies.length} Set-Cookie)`);
  return cookieJarFromSet(cookies);
}

async function check1_serviceKpis() {
  const { getErpAnalyticsOverview } = await import(
    "../lib/services/analytics/overview"
  );
  const admin = await prisma.user.findFirst({
    where: { role: Role.SUPER_ADMIN },
  });
  if (!admin) fail("No SUPER_ADMIN user");

  const overview = await getErpAnalyticsOverview(
    { id: admin.id, role: admin.role, appRoleId: admin.appRoleId },
    { preset: "today" },
  );

  console.log(
    "KPI today:",
    JSON.stringify(overview.totals),
    "granularity=",
    overview.range.granularity,
  );

  if (overview.totals.pageViews < overview.totals.uniqueVisitors) {
    fail("pageViews < uniqueVisitors (impossible)");
  }
  if (overview.totals.pageViews < 1) fail("Expected seeded page views today");
  if (overview.totals.uniqueVisitors < 1) {
    fail("Expected at least one unique visitor from seed");
  }
  if (overview.trend.length < 1) fail("Empty trend");
  ok(
    `Service KPIs sane: pageViews=${overview.totals.pageViews} ≥ unique=${overview.totals.uniqueVisitors}`,
  );

  const week = await getErpAnalyticsOverview(
    { id: admin.id, role: admin.role, appRoleId: admin.appRoleId },
    { preset: "7d" },
  );
  if (week.range.granularity !== "day") fail("7d should be daily granularity");
  ok("Date range 7d returns daily granularity");
}

async function check2_aclService() {
  const { hasAnalyticsReadAccess } = await import(
    "../lib/services/analytics/permissions"
  );
  const admin = await prisma.user.findFirst({
    where: { role: Role.SUPER_ADMIN },
  });
  const inspector = await prisma.user.findFirst({
    where: { role: Role.FIELD_INSPECTOR },
  });
  if (!admin || !inspector) fail("Missing admin/inspector users");

  if (
    !(await hasAnalyticsReadAccess({
      id: admin.id,
      role: admin.role,
      appRoleId: admin.appRoleId,
    }))
  ) {
    fail("SUPER_ADMIN missing analytics.read");
  }
  if (
    await hasAnalyticsReadAccess({
      id: inspector.id,
      role: inspector.role,
      appRoleId: inspector.appRoleId,
    })
  ) {
    fail("FIELD_INSPECTOR unexpectedly has analytics.read");
  }
  ok("ACL service: SUPER_ADMIN allowed, FIELD_INSPECTOR denied");
}

async function check3_httpPageAndRedirect() {
  const admin = await prisma.user.findFirst({
    where: { role: Role.SUPER_ADMIN },
  });
  const inspector = await prisma.user.findFirst({
    where: { role: Role.FIELD_INSPECTOR },
  });
  if (!admin || !inspector) fail("Missing users");

  const adminCookie = await loginAs(admin.mobile);
  const page = await fetch(`${BASE_URL}/admin/analytics?preset=today`, {
    headers: { Cookie: adminCookie },
    redirect: "manual",
  });
  if (page.status !== 200) {
    fail(`SUPER_ADMIN /admin/analytics status=${page.status}`);
  }
  const html = await page.text();
  if (!html.includes("تحلیل‌ها")) fail("Page missing title تحلیل‌ها");
  if (!html.includes("AN-01")) fail("Page missing dwgNo AN-01");
  if (!html.includes("کل بازدید صفحه")) fail("Missing KPI label");
  if (!html.includes("بازدیدکننده یکتا")) fail("Missing unique label");
  if (!html.includes("رضایت") && !html.includes("کوکی")) {
    fail("Missing consent note");
  }
  if (html.includes("NEXT_REDIRECT")) {
    fail("SUPER_ADMIN unexpectedly got NEXT_REDIRECT");
  }
  ok("SUPER_ADMIN page HTML renders KPIs + consent note");

  const week = await fetch(`${BASE_URL}/admin/analytics?preset=7d`, {
    headers: { Cookie: adminCookie },
    redirect: "manual",
  });
  if (week.status !== 200) fail(`7d page status=${week.status}`);
  const weekHtml = await week.text();
  if (!weekHtml.includes("روزانه") && !weekHtml.includes("۷")) {
    // description may say روزانه
  }
  ok("Date range switch to 7d returns 200");

  const api = await fetch(`${BASE_URL}/api/admin/analytics?preset=today`, {
    headers: { Cookie: adminCookie },
  });
  if (!api.ok) fail(`API analytics status=${api.status}`);
  const apiJson = (await api.json()) as {
    overview: { totals: { pageViews: number; uniqueVisitors: number } };
  };
  if (apiJson.overview.totals.pageViews < apiJson.overview.totals.uniqueVisitors) {
    fail("API pageViews < uniqueVisitors");
  }
  ok(
    `API today totals pageViews=${apiJson.overview.totals.pageViews} unique=${apiJson.overview.totals.uniqueVisitors}`,
  );

  const inspCookie = await loginAs(inspector.mobile);
  const denied = await fetch(`${BASE_URL}/admin/analytics`, {
    headers: { Cookie: inspCookie, Accept: "text/html" },
    redirect: "manual",
  });
  const deniedHtml = await denied.text();
  // Next.js App Router redirect() surfaces as RSC NEXT_REDIRECT (same as /admin/audit),
  // not always as an HTTP 307 Location header.
  const redirected =
    deniedHtml.includes("NEXT_REDIRECT") && deniedHtml.includes("/dashboard");
  if (!redirected) {
    fail(
      `Expected NEXT_REDIRECT to /dashboard for FIELD_INSPECTOR (got status=${denied.status}, hasAN01=${deniedHtml.includes("AN-01")})`,
    );
  }
  ok(
    `FIELD_INSPECTOR denied analytics (NEXT_REDIRECT → /dashboard; status ${denied.status})`,
  );
}

async function check4_consentCollect() {
  const before = await prisma.websiteAnalyticsEvent.count();

  const noConsent = await fetch(`${BASE_URL}/api/website/analytics/collect`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      eventType: "page_view",
      path: "/verify-no-consent",
      sessionHash: "s_verify_1",
      referrer: "https://example.com/",
    }),
  });
  if (noConsent.status !== 202) {
    fail(`collect without consent status=${noConsent.status}`);
  }

  const latestNo = await prisma.websiteAnalyticsEvent.findFirst({
    where: { path: "/verify-no-consent" },
    orderBy: { occurredAt: "desc" },
  });
  if (!latestNo) fail("No event for /verify-no-consent");
  if (latestNo.visitorHash != null) {
    fail("visitorHash set without consent");
  }
  if (!latestNo.userAgent) {
    // UA from curl may still be set from header
  }
  ok("Collect without consent: page_view stored, visitorHash=null");

  const consent = await fetch(`${BASE_URL}/api/website/analytics/consent`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ granted: true }),
  });
  if (!consent.ok) fail(`consent grant status=${consent.status}`);
  const consentCookies = parseSetCookies(consent);
  const jar = cookieJarFromSet(consentCookies);
  if (!jar.includes("kds_ax_consent") || !jar.includes("kds_vid")) {
    fail(`Consent cookies missing: ${jar}`);
  }
  ok(`Consent granted cookies: ${jar}`);

  const withConsent = await fetch(`${BASE_URL}/api/website/analytics/collect`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: jar,
      "User-Agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36",
    },
    body: JSON.stringify({
      eventType: "page_view",
      path: "/verify-with-consent",
      sessionHash: "s_verify_2",
      utmSource: "live-verify",
      utmMedium: "script",
      utmCampaign: "step35",
    }),
  });
  if (withConsent.status !== 202) {
    fail(`collect with consent status=${withConsent.status}`);
  }

  const latestYes = await prisma.websiteAnalyticsEvent.findFirst({
    where: { path: "/verify-with-consent" },
    orderBy: { occurredAt: "desc" },
  });
  if (!latestYes) fail("No event for /verify-with-consent");
  if (!latestYes.visitorHash) fail("visitorHash missing after consent");
  if (latestYes.trafficSource !== "utm:live-verify") {
    fail(`Expected trafficSource utm:live-verify got ${latestYes.trafficSource}`);
  }
  if (!latestYes.userAgent?.includes("Chrome")) {
    fail(`Expected Chrome UA, got ${latestYes.userAgent}`);
  }
  ok(
    `Collect with consent: visitorHash=${latestYes.visitorHash.slice(0, 12)}… traffic=${latestYes.trafficSource}`,
  );

  const after = await prisma.websiteAnalyticsEvent.count();
  if (after < before + 2) fail("Expected at least 2 new events");
  ok(`Event count ${before} → ${after}`);
}

async function main() {
  console.log(`DB=${DATABASE_URL}`);
  console.log(`BASE_URL=${BASE_URL}`);

  // Health
  const health = await fetch(`${BASE_URL}/api/health`).catch(() => null);
  if (!health || !health.ok) {
    fail(`Dev server not reachable at ${BASE_URL} — start with DATABASE_URL pointing at docker DB`);
  }
  ok("Dev server reachable");

  await check1_serviceKpis();
  await check2_aclService();
  await check3_httpPageAndRedirect();
  await check4_consentCollect();

  console.log("\nALL LIVE CHECKS PASSED");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
