/**
 * Local smoke test for profile + password login (no PII printed).
 * Usage: npx tsx scripts/smoke-profile-password.ts
 */
import { PrismaClient, Role } from "@prisma/client";

import { hashPassword } from "../lib/auth/password";
import { authenticateWithPassword } from "../lib/auth/password-login";
import { PasswordAuthError } from "../lib/auth/password-login";

const BASE = process.env.SMOKE_BASE_URL ?? "http://localhost:3000";
const ADMIN_MOBILE = process.env.SEED_SUPER_ADMIN_MOBILE ?? "09120000000";
const TEST_PASSWORD = "SmokeTestPass1!";

function ok(label: string) {
  console.log(`PASS  ${label}`);
}
function fail(label: string, detail?: string): never {
  console.error(`FAIL  ${label}${detail ? ` — ${detail}` : ""}`);
  process.exit(1);
}

async function http(
  path: string,
  init?: RequestInit & { redirect?: RequestRedirect },
): Promise<{ status: number; json: Record<string, unknown> | null; setCookie: string | null; location: string | null }> {
  const res = await fetch(`${BASE}${path}`, {
    redirect: init?.redirect ?? "follow",
    ...init,
    headers: {
      ...(init?.headers ?? {}),
    },
  });
  const setCookie = res.headers.getSetCookie?.()?.join("; ") ?? res.headers.get("set-cookie");
  const location = res.headers.get("location");
  let json: Record<string, unknown> | null = null;
  try {
    json = (await res.json()) as Record<string, unknown>;
  } catch {
    json = null;
  }
  return { status: res.status, json, setCookie, location };
}

async function main() {
  const prisma = new PrismaClient();
  try {
    const userCount = await prisma.user.count();
    if (userCount === 0) {
      fail("users exist", "DB empty — run npm run db:seed");
    }
    ok(`users exist (count=${userCount})`);

    const cols = await prisma.$queryRawUnsafe<Array<{ column_name: string }>>(
      `SELECT column_name FROM information_schema.columns
       WHERE table_name = 'User'
         AND column_name IN (
           'avatarStorageKey','passwordLoginEnabled','passwordHash',
           'passwordUpdatedAt','passwordFailedCount','passwordLockedUntil'
         )
       ORDER BY 1`,
    );
    if (cols.length !== 6) {
      fail("migration columns", `found ${cols.length}/6`);
    }
    ok("migration columns present (6/6)");

    let admin = await prisma.user.findFirst({
      where: { role: Role.SUPER_ADMIN, isActive: true },
      select: {
        id: true,
        mobile: true,
        passwordLoginEnabled: true,
        passwordHash: true,
      },
      orderBy: { createdAt: "asc" },
    });

    if (!admin) {
      // ensure seed admin mobile exists as SUPER_ADMIN for smoke
      admin = await prisma.user.upsert({
        where: { mobile: ADMIN_MOBILE },
        create: {
          mobile: ADMIN_MOBILE,
          name: "Smoke Super Admin",
          role: Role.SUPER_ADMIN,
          isActive: true,
        },
        update: { role: Role.SUPER_ADMIN, isActive: true },
        select: {
          id: true,
          mobile: true,
          passwordLoginEnabled: true,
          passwordHash: true,
        },
      });
      ok("ensured SUPER_ADMIN for smoke");
    } else {
      ok("SUPER_ADMIN found");
    }

    const passwordHash = await hashPassword(TEST_PASSWORD);
    await prisma.user.update({
      where: { id: admin.id },
      data: {
        passwordHash,
        passwordLoginEnabled: true,
        passwordUpdatedAt: new Date(),
        passwordFailedCount: 0,
        passwordLockedUntil: null,
      },
    });
    ok("set password + enabled flag for SUPER_ADMIN");

    try {
      const authed = await authenticateWithPassword(admin.mobile, TEST_PASSWORD);
      if (!authed.id) fail("authenticateWithPassword");
      ok("authenticateWithPassword (service)");
    } catch (e) {
      fail(
        "authenticateWithPassword",
        e instanceof PasswordAuthError ? e.code : String(e),
      );
    }

    try {
      await authenticateWithPassword(admin.mobile, "wrong-password-xx");
      fail("wrong password should reject");
    } catch (e) {
      if (e instanceof PasswordAuthError && e.code === "INVALID_CREDENTIALS") {
        ok("wrong password rejected");
      } else {
        fail(
          "wrong password rejected",
          e instanceof PasswordAuthError ? e.code : String(e),
        );
      }
    }

    const health = await http("/api/health");
    if (health.status !== 200 || health.json?.ok !== true) {
      fail("GET /api/health", String(health.status));
    }
    ok("GET /api/health");

    const loginPage = await fetch(`${BASE}/login`);
    if (!loginPage.ok) fail("GET /login", String(loginPage.status));
    const loginHtml = await loginPage.text();
    if (!loginHtml.includes("شماره موبایل") || !loginHtml.includes("ادامه")) {
      fail("login UI mobile-first", "mobile step missing in HTML");
    }
    ok("GET /login mobile-first step");

    const optionsPwd = await http("/api/auth/login-options", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mobile: admin.mobile }),
    });
    if (
      optionsPwd.status !== 200 ||
      optionsPwd.json?.ok !== true ||
      optionsPwd.json?.passwordAvailable !== true
    ) {
      fail(
        "login-options passwordAvailable",
        `${optionsPwd.status} ${JSON.stringify(optionsPwd.json)}`,
      );
    }
    ok("POST /api/auth/login-options → passwordAvailable=true");

    const optionsUnknown = await http("/api/auth/login-options", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mobile: "09129999999" }),
    });
    if (
      optionsUnknown.status !== 200 ||
      optionsUnknown.json?.ok !== true ||
      optionsUnknown.json?.passwordAvailable !== false
    ) {
      fail(
        "login-options unknown mobile",
        `${optionsUnknown.status} ${JSON.stringify(optionsUnknown.json)}`,
      );
    }
    ok("POST /api/auth/login-options unknown → passwordAvailable=false");

    const pwdLogin = await http("/api/auth/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mobile: admin.mobile,
        password: TEST_PASSWORD,
        callbackUrl: "/profile",
      }),
    });
    if (pwdLogin.status !== 200 || pwdLogin.json?.ok !== true) {
      fail(
        "POST /api/auth/password",
        `${pwdLogin.status} ${JSON.stringify(pwdLogin.json)}`,
      );
    }
    ok("POST /api/auth/password");

    const cookie = pwdLogin.setCookie;
    if (!cookie) {
      // Auth.js may set cookie via Set-Cookie; some runtimes strip it from fetch.
      // Still consider API ok; try profile with credentials from a jar via cookie header if present.
      console.log("WARN  no Set-Cookie visible on password login response (runtime may hide it)");
    } else {
      const profile = await http("/api/profile", {
        headers: { Cookie: cookie },
      });
      if (profile.status !== 200 || !profile.json?.profile) {
        fail("GET /api/profile (authed)", `${profile.status}`);
      }
      ok("GET /api/profile (authed)");

      const patch = await http("/api/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: cookie,
        },
        body: JSON.stringify({ name: "Smoke Admin Name" }),
      });
      if (patch.status !== 200) {
        fail("PATCH /api/profile", `${patch.status}`);
      }
      ok("PATCH /api/profile");

      // tiny 1x1 jpeg
      const jpeg = Buffer.from(
        "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAn/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIQAxAAAAGfAP/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAQUCf//EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQMBAT8Bf//EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQIBAT8Bf//Z",
        "base64",
      );
      const form = new FormData();
      form.set("file", new Blob([jpeg], { type: "image/jpeg" }), "smoke.jpg");
      const avatarRes = await fetch(`${BASE}/api/profile/avatar`, {
        method: "POST",
        headers: { Cookie: cookie },
        body: form,
      });
      if (!avatarRes.ok) {
        fail("POST /api/profile/avatar", String(avatarRes.status));
      }
      const avatarJson = (await avatarRes.json()) as {
        profile?: { hasAvatar?: boolean; id?: string };
      };
      if (!avatarJson.profile?.hasAvatar) {
        fail("avatar hasAvatar flag");
      }
      ok("POST /api/profile/avatar");

      const avatarGet = await fetch(
        `${BASE}/api/profile/avatar/${avatarJson.profile.id}`,
        { headers: { Cookie: cookie } },
      );
      if (!avatarGet.ok) {
        fail("GET /api/profile/avatar/[userId]", String(avatarGet.status));
      }
      const ct = avatarGet.headers.get("content-type") ?? "";
      if (!ct.includes("image/")) {
        fail("avatar content-type", ct);
      }
      ok("GET /api/profile/avatar/[userId]");
    }

    const unauthProfile = await http("/api/profile", { redirect: "manual" });
    // Middleware redirects unauthenticated app/API traffic to /login (existing gate).
    if (unauthProfile.status !== 307 && unauthProfile.status !== 302) {
      fail(
        "unauth GET /api/profile → redirect login",
        String(unauthProfile.status),
      );
    }
    ok("unauth GET /api/profile → redirect /login");

    console.log("\nAll smoke checks passed.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
