/**
 * Milestone smoke: OTP login via lib + HTTP route checks.
 * Run: npx tsx scripts/smoke-milestone-test.ts
 */
import { requestOtp } from "../lib/auth/otp";

const BASE = process.env.SMOKE_BASE_URL ?? "http://localhost:3000";
const MOBILE = process.env.SMOKE_MOBILE ?? "09120000000";

const PUBLIC = [
  "/",
  "/blog",
  "/about",
  "/services",
  "/projects",
  "/contact",
  "/careers",
  "/faq",
  "/news",
  "/login",
  "/cooperate",
  "/privacy",
  "/terms",
  "/gallery",
  "/certificates",
  "/downloads",
  "/consultation",
] as const;

const PWA = [
  "/manifest.webmanifest",
  "/sw.js",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
] as const;

const APP = [
  "/dashboard",
  "/tickets",
  "/tickets/new",
  "/search",
  "/notifications",
  "/profile",
  "/profile/activity",
  "/messenger",
  "/payroll",
  "/admin/organizations",
  "/admin/organizations/companies",
  "/admin/organizations/projects",
  "/admin/organizations/departments",
  "/admin/recruitment",
  "/admin/users",
  "/admin/users/roles",
  "/admin/analytics",
  "/admin/audit",
  "/admin/site-features",
  "/admin/financial",
  "/admin/financial/forecast",
  "/admin/financial-reports",
  "/admin/payroll",
  "/admin/payroll/periods",
  "/admin/payroll/runs",
  "/admin/payroll/employees",
  "/admin/missions",
  "/admin/site-visits",
  "/admin/operations/calendar",
  "/admin/operations/reports",
  "/admin/messenger",
  "/admin/website",
  "/admin/notifications/deliveries",
  "/admin/notifications/templates",
] as const;

type Row = { path: string; status: number; loc: string; ctype: string };

function parseCookies(res: Response): string {
  const anyHeaders = res.headers as Headers & {
    getSetCookie?: () => string[];
  };
  const parts =
    typeof anyHeaders.getSetCookie === "function"
      ? anyHeaders.getSetCookie()
      : [];
  if (parts.length > 0) {
    return parts.map((c) => c.split(";")[0]!).join("; ");
  }
  const single = res.headers.get("set-cookie");
  return single
    ? single
        .split(/,(?=\s*[^;]+=)/)
        .map((c) => c.split(";")[0]!.trim())
        .join("; ")
    : "";
}

async function check(path: string, cookie?: string): Promise<Row> {
  const res = await fetch(`${BASE}${path}`, {
    redirect: "manual",
    headers: cookie ? { cookie } : {},
  });
  return {
    path,
    status: res.status,
    loc: res.headers.get("location") ?? "",
    ctype: res.headers.get("content-type") ?? "",
  };
}

async function login(): Promise<string> {
  let code = "";
  const origInfo = console.info.bind(console);
  console.info = (...args: unknown[]) => {
    const s = args.map(String).join(" ");
    const m = s.match(/\b(\d{6})\b/);
    if (m) code = m[1]!;
    origInfo(...args);
  };
  try {
    await requestOtp(MOBILE);
  } finally {
    console.info = origInfo;
  }
  if (!code) {
    throw new Error("OTP code not captured from console SMS");
  }

  const verify = await fetch(`${BASE}/api/auth/otp/verify`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ mobile: MOBILE, code }),
  });
  const body = (await verify.json()) as { ok?: boolean; error?: string };
  if (!verify.ok || !body.ok) {
    throw new Error(`verify failed: ${verify.status} ${JSON.stringify(body)}`);
  }
  const cookie = parseCookies(verify);
  if (!cookie.includes("session-token")) {
    throw new Error(`missing session cookie: ${cookie}`);
  }
  return cookie;
}

function line(tag: string, r: Row) {
  const extra = [r.loc && `-> ${r.loc}`, r.ctype && `ctype=${r.ctype}`]
    .filter(Boolean)
    .join(" ");
  console.log(`${tag} ${r.status} ${r.path}${extra ? ` ${extra}` : ""}`);
}

async function main() {
  console.log(`BASE=${BASE} MOBILE=${MOBILE}`);

  console.log("\n== M1 public ==");
  const publicRows: Row[] = [];
  for (const p of PUBLIC) {
    const r = await check(p);
    publicRows.push(r);
    line(r.status === 200 ? "OK" : "FAIL", r);
  }

  console.log("\n== M6 PWA static ==");
  const pwaRows: Row[] = [];
  for (const p of PWA) {
    const r = await check(p);
    pwaRows.push(r);
    const ok =
      r.status === 200 &&
      !r.ctype.includes("text/html") &&
      !r.loc.includes("/login");
    line(ok ? "OK" : "FAIL", r);
  }

  console.log("\n== M2 login ==");
  const cookie = await login();
  console.log("OK session cookie acquired");

  console.log("\n== M3-M5 app routes ==");
  const appRows: Row[] = [];
  for (const p of APP) {
    const r = await check(p, cookie);
    appRows.push(r);
    const ok =
      r.status === 200 ||
      (r.status >= 300 && r.status < 400 && !r.loc.includes("/login"));
    // treat redirect-to-login as fail
    const failLogin = r.loc.includes("/login");
    line(!failLogin && (r.status === 200 || r.status === 307 || r.status === 308) ? (r.status === 200 ? "OK" : "REDIR") : "FAIL", r);
  }

  const badPublic = publicRows.filter((r) => r.status !== 200);
  const badPwa = pwaRows.filter(
    (r) =>
      r.status !== 200 ||
      r.ctype.includes("text/html") ||
      r.loc.includes("/login"),
  );
  const badApp = appRows.filter(
    (r) => r.status !== 200 || r.loc.includes("/login"),
  );

  console.log("\n== SUMMARY ==");
  console.log(`public: ${PUBLIC.length - badPublic.length}/${PUBLIC.length} OK`);
  console.log(`pwa: ${PWA.length - badPwa.length}/${PWA.length} OK`);
  if (badPwa.length) console.log("pwa fails:", badPwa);
  console.log(`app: ${APP.length - badApp.length}/${APP.length} OK`);
  if (badApp.length) {
    console.log(
      "app fails:",
      badApp.map((r) => `${r.status} ${r.path}${r.loc ? ` -> ${r.loc}` : ""}`),
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
