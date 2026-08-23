/**
 * Team Tasks Stage 3 — live HTTP + cron + HTML checks.
 * Requires local Postgres and `npm run dev` on BASE_URL (default :3000).
 * Run: npx tsx scripts/live-verify-team-tasks.ts
 */
import { createHash } from "node:crypto";
import http from "node:http";
import https from "node:https";
import { URL } from "node:url";
import { config } from "dotenv";
import { PrismaClient, Role } from "@prisma/client";

import { SYSTEM_APP_ROLE_CODES } from "../lib/auth/permissions/legacy-map";
import { getStorageProvider } from "../lib/providers/storage";
import { dispatchDueTeamTaskReminders } from "../lib/services/team-tasks/reminders";

config({ path: ".env" });

/** First Turbopack compile of new routes on this box exceeded fetch/undici's ~300s headers timeout. */
const REQUEST_TIMEOUT_MS = 15 * 60 * 1000;

const BASE_URL = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const AUTH_SECRET = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;
const CRON_SECRET = process.env.CRON_SECRET?.trim();

const prisma = new PrismaClient();

function fail(msg: string): never {
  console.error(`FAIL: ${msg}`);
  process.exit(1);
}

function ok(msg: string) {
  console.log(`OK: ${msg}`);
}

function hashOtp(mobile: string, code: string): string {
  if (!AUTH_SECRET) fail("AUTH_SECRET missing in .env");
  return createHash("sha256")
    .update(`${AUTH_SECRET}:${mobile}:${code}`)
    .digest("hex");
}

function cookieJar(setCookies: string[]): string {
  return setCookies
    .map((c) => c.split(";")[0])
    .filter(Boolean)
    .join("; ");
}

type HttpResult = {
  status: number;
  text: string;
  buffer: Buffer;
  headers: http.IncomingHttpHeaders;
};

function httpRequest(
  urlStr: string,
  opts: {
    method?: string;
    headers?: Record<string, string>;
    body?: Buffer | string | null;
    followRedirects?: boolean;
  } = {},
): Promise<HttpResult> {
  return new Promise((resolve, reject) => {
    const url = new URL(urlStr);
    const lib = url.protocol === "https:" ? https : http;
    const method = (opts.method ?? "GET").toUpperCase();
    const bodyBuf =
      opts.body == null
        ? null
        : Buffer.isBuffer(opts.body)
          ? opts.body
          : Buffer.from(opts.body);
    const headers = { ...(opts.headers ?? {}) };
    if (bodyBuf && !headers["Content-Length"]) {
      headers["Content-Length"] = String(bodyBuf.byteLength);
    }
    const req = lib.request(
      {
        hostname: url.hostname,
        port: url.port,
        path: `${url.pathname}${url.search}`,
        method,
        headers,
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => chunks.push(chunk));
        res.on("end", () => {
          const location = res.headers.location;
          if (
            opts.followRedirects &&
            location &&
            res.statusCode &&
            res.statusCode >= 300 &&
            res.statusCode < 400
          ) {
            const next = new URL(location, urlStr).toString();
            httpRequest(next, {
              ...opts,
              method: "GET",
              body: null,
            })
              .then(resolve)
              .catch(reject);
            return;
          }
          const buffer = Buffer.concat(chunks);
          resolve({
            status: res.statusCode ?? 0,
            text: buffer.toString("utf8"),
            buffer,
            headers: res.headers,
          });
        });
      },
    );
    req.setTimeout(REQUEST_TIMEOUT_MS, () => {
      req.destroy();
      reject(new Error(`timeout ${method} ${urlStr}`));
    });
    req.on("error", reject);
    if (bodyBuf) req.write(bodyBuf);
    req.end();
  });
}

function setCookiesFrom(headers: http.IncomingHttpHeaders): string[] {
  const raw = headers["set-cookie"];
  if (!raw) return [];
  return Array.isArray(raw) ? raw : [raw];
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
  console.log(`… POST /api/auth/otp/verify ${mobile}`);
  const res = await httpRequest(`${BASE_URL}/api/auth/otp/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mobile, code }),
  });
  if (res.status < 200 || res.status >= 300) {
    fail(`OTP verify ${mobile}: ${res.status} ${res.text}`);
  }
  const cookies = setCookiesFrom(res.headers);
  if (cookies.length === 0) fail(`No cookies for ${mobile}`);
  return cookieJar(cookies);
}

async function api(
  cookie: string,
  path: string,
  init: {
    method?: string;
    body?: string | Buffer | null;
    contentType?: string;
    extraHeaders?: Record<string, string>;
  } = {},
): Promise<{ status: number; json: unknown; text: string; buffer: Buffer }> {
  const method = (init.method ?? "GET").toUpperCase();
  console.log(`… ${method} ${path}`);
  const headers: Record<string, string> = {
    cookie,
    ...(init.extraHeaders ?? {}),
  };
  if (init.contentType) {
    headers["Content-Type"] = init.contentType;
  } else if (init.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  const res = await httpRequest(`${BASE_URL}${path}`, {
    method,
    headers,
    body: init.body ?? null,
  });
  let json: unknown = null;
  try {
    json = res.text ? JSON.parse(res.text) : null;
  } catch {
    json = null;
  }
  return { status: res.status, json, text: res.text, buffer: res.buffer };
}

async function ensureRole(role: Role) {
  const code = SYSTEM_APP_ROLE_CODES[role];
  const appRole = await prisma.appRole.findUnique({ where: { code } });
  if (!appRole) {
    fail(`Missing AppRole ${code} — run npx tsx scripts/seed-system-approles.ts`);
  }
  const hasTeamRead = await prisma.appRolePermission.findFirst({
    where: { appRoleId: appRole.id, permissionKey: "tasks.team.read" },
  });
  if (role !== "EXTERNAL_USER" && !hasTeamRead && role !== "COLLABORATING_ENGINEER") {
    fail(`AppRole ${code} missing tasks.team.read — re-seed system AppRoles`);
  }
  return appRole;
}

async function main() {
  const health = await httpRequest(`${BASE_URL}/api/health`).catch(() => null);
  if (!health || health.status !== 200) {
    fail(`Dev server not reachable at ${BASE_URL}/api/health — start npm run dev`);
  }
  ok(`dev server ${BASE_URL}`);

  const applied = await prisma.$queryRaw<Array<{ migration_name: string }>>`
    SELECT migration_name FROM _prisma_migrations
    WHERE migration_name = '20260822170000_team_tasks_m1_foundation'
  `;
  if (applied.length !== 1) fail("migration 20260822170000 not in applied set");
  ok("migration 20260822170000 applied");

  await prisma.siteFeatureFlag.upsert({
    where: { key: "team_tasks" },
    create: { key: "team_tasks", enabled: true, updatedAt: new Date() },
    update: { enabled: true, updatedAt: new Date() },
  });
  ok("team_tasks flag enabled in DB");

  const stamp = Date.now();
  const mobile = (n: number) => `09${String(stamp + n).slice(-9)}`;

  const ceoRole = await ensureRole("MANAGING_DIRECTOR");
  const mgrRole = await ensureRole("DEPARTMENT_LEADER");
  const staffRole = await ensureRole("FIELD_INSPECTOR");
  const outRole = await ensureRole("ACCOUNTANT");
  const extRole = await ensureRole("EXTERNAL_USER");

  const ceo = await prisma.user.create({
    data: {
      mobile: mobile(0),
      name: "TT3 CEO",
      role: "MANAGING_DIRECTOR",
      appRoleId: ceoRole.id,
    },
  });
  const manager = await prisma.user.create({
    data: {
      mobile: mobile(1),
      name: "TT3 Mgr",
      role: "DEPARTMENT_LEADER",
      appRoleId: mgrRole.id,
    },
  });
  const staff = await prisma.user.create({
    data: {
      mobile: mobile(2),
      name: "TT3 Staff",
      role: "FIELD_INSPECTOR",
      appRoleId: staffRole.id,
    },
  });
  const outsider = await prisma.user.create({
    data: {
      mobile: mobile(3),
      name: "TT3 Out",
      role: "ACCOUNTANT",
      appRoleId: outRole.id,
    },
  });
  const external = await prisma.user.create({
    data: {
      mobile: mobile(4),
      name: "TT3 Ext",
      role: "EXTERNAL_USER",
      appRoleId: extRole.id,
    },
  });

  const dept = await prisma.department.create({
    data: {
      slug: `tt3-${stamp}`,
      nameFa: "دپارتمان زنده تیم",
      managerId: manager.id,
    },
  });
  await prisma.departmentOperator.create({
    data: { departmentId: dept.id, userId: staff.id },
  });

  const ids = {
    users: [ceo.id, manager.id, staff.id, outsider.id, external.id],
    dept: dept.id,
    tasks: [] as string[],
  };

  try {
    const ceoCookie = await loginAs(ceo.mobile);
    const mgrCookie = await loginAs(manager.mobile);
    const staffCookie = await loginAs(staff.mobile);
    const outCookie = await loginAs(outsider.mobile);
    const extCookie = await loginAs(external.mobile);
    ok("logged in CEO / mgr / staff / outsider / external");

    const listCeo = await api(ceoCookie, "/api/team-tasks?pageSize=5");
    if (listCeo.status !== 200) {
      fail(`CEO list ${listCeo.status} ${listCeo.text}`);
    }
    ok(`CEO list HTTP ${listCeo.status}`);

    const created = await api(ceoCookie, "/api/team-tasks", {
      method: "POST",
      body: JSON.stringify({
        title: "TT3 live assign",
        assigneeId: staff.id,
        recurrence: "WEEKLY",
        dueAt: "2026-08-09T12:00:00.000Z",
        reminderAt: new Date(Date.now() - 60_000).toISOString(),
      }),
    });
    if (created.status !== 201) fail(`CEO create ${created.status} ${created.text}`);
    const createdJson = created.json as { task: { id: string; departmentId: string | null } };
    const taskId = createdJson.task.id;
    ids.tasks.push(taskId);
    if (createdJson.task.departmentId !== dept.id) {
      fail(`department stamp observed=${createdJson.task.departmentId}`);
    }
    ok(`CEO create id=${taskId} dept=${dept.id}`);

    const peerGet = await api(outCookie, `/api/team-tasks/${taskId}`);
    if (peerGet.status !== 200) fail(`outsider GET ${peerGet.status}`);
    ok("other staff can GET");

    const peerPatch = await api(outCookie, `/api/team-tasks/${taskId}`, {
      method: "PATCH",
      body: JSON.stringify({ title: "nope" }),
    });
    if (peerPatch.status !== 403) {
      fail(`outsider PATCH expected 403 got ${peerPatch.status} ${peerPatch.text}`);
    }
    ok("other staff PATCH 403");

    const mgrPatch = await api(mgrCookie, `/api/team-tasks/${taskId}`, {
      method: "PATCH",
      body: JSON.stringify({ title: "TT3 mgr edited" }),
    });
    if (mgrPatch.status !== 200) {
      fail(`mgr PATCH ${mgrPatch.status} ${mgrPatch.text}`);
    }
    const mgrTitle = (mgrPatch.json as { task: { title: string } }).task.title;
    if (mgrTitle !== "TT3 mgr edited") fail(`mgr title observed=${mgrTitle}`);
    ok("dept manager edited CEO-assigned task");

    const staffComplete = await api(staffCookie, `/api/team-tasks/${taskId}/complete`, {
      method: "POST",
    });
    if (staffComplete.status !== 200) {
      fail(`complete ${staffComplete.status} ${staffComplete.text}`);
    }
    const child = await prisma.teamTask.findFirst({
      where: { parentTaskId: taskId, status: "PENDING" },
    });
    if (!child) fail("weekly child missing after HTTP complete");
    ids.tasks.push(child.id);
    ok(`complete spawned child ${child.id} assignee=${child.assigneeId}`);

    const comment = await api(staffCookie, `/api/team-tasks/${taskId}/comments`, {
      method: "POST",
      body: JSON.stringify({ body: "live comment" }),
    });
    if (comment.status !== 201) fail(`comment ${comment.status} ${comment.text}`);
    ok("staff comment 201");

    const boundary = `----tt3${Date.now()}`;
    const fileBody = Buffer.concat([
      Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="live.pdf"\r\nContent-Type: application/pdf\r\n\r\n`,
      ),
      Buffer.from("live-verify"),
      Buffer.from(`\r\n--${boundary}--\r\n`),
    ]);
    const upload = await api(staffCookie, `/api/team-tasks/${taskId}/files`, {
      method: "POST",
      body: fileBody,
      contentType: `multipart/form-data; boundary=${boundary}`,
    });
    if (upload.status !== 201) fail(`upload ${upload.status} ${upload.text}`);
    const fileId = (upload.json as { task: { files: Array<{ id: string }> } }).task
      .files[0]?.id;
    if (!fileId) fail("upload returned no file id");
    const download = await api(
      outCookie,
      `/api/team-tasks/${taskId}/files/${fileId}`,
    );
    if (download.status !== 200) fail(`download ${download.status}`);
    ok(`file upload+peer download ${download.status} bytes=${download.buffer.byteLength}`);

    const snooze = await api(staffCookie, `/api/team-tasks/${child.id}/snooze`, {
      method: "POST",
      body: JSON.stringify({ preset: "HOUR" }),
    });
    if (snooze.status !== 200) fail(`snooze ${snooze.status} ${snooze.text}`);
    ok("assignee snooze 200");

    const staffCancel = await api(staffCookie, `/api/team-tasks/${child.id}/cancel`, {
      method: "POST",
    });
    if (staffCancel.status !== 403) {
      fail(`assignee cancel expected 403 got ${staffCancel.status}`);
    }
    ok("assignee cancel 403");

    const extList = await api(extCookie, "/api/team-tasks");
    if (extList.status !== 403) {
      fail(`external list expected 403 got ${extList.status} ${extList.text}`);
    }
    ok("EXTERNAL_USER list 403");

    console.log("… GET /tasks?tab=team (CEO)");
    const ceoPage = await httpRequest(`${BASE_URL}/tasks?tab=team`, {
      headers: { cookie: ceoCookie },
      followRedirects: true,
    });
    if (ceoPage.status !== 200) fail(`CEO /tasks?tab=team ${ceoPage.status}`);
    if (!ceoPage.text.includes("تیمی") || !ceoPage.text.includes("ارجاع‌شده به من")) {
      fail("CEO team tab HTML missing expected copy");
    }
    ok("CEO team tab HTML has تیمی + filter");

    console.log("… GET /tasks?tab=team (EXTERNAL_USER)");
    const extPage = await httpRequest(`${BASE_URL}/tasks?tab=team`, {
      headers: { cookie: extCookie },
      followRedirects: true,
    });
    if (extPage.text.includes("ارجاع‌شده به من") || extPage.text.includes("ارجاع کار تیمی")) {
      fail("EXTERNAL_USER saw team board copy");
    }
    ok("EXTERNAL_USER ?tab=team does not render team board");

    await prisma.teamTask.update({
      where: { id: child.id },
      data: {
        reminderAt: new Date(Date.now() - 5_000),
        reminderSentAt: null,
      },
    });
    const first = await dispatchDueTeamTaskReminders({ batchSize: 50 });
    const second = await dispatchDueTeamTaskReminders({ batchSize: 50 });
    const notifCount = await prisma.notification.count({
      where: { entityId: child.id, eventKey: "TEAM_TASK_REMINDER" },
    });
    if (first.sent < 1) fail(`cron first sent=${first.sent} scanned=${first.scanned}`);
    if (second.sent !== 0) fail(`cron second sent=${second.sent} (not idempotent)`);
    if (notifCount !== 1) fail(`reminder notifications observed=${notifCount}`);
    ok(`cron remind first.sent=${first.sent} second.sent=${second.sent} notifs=${notifCount}`);

    if (CRON_SECRET) {
      console.log("… POST /api/cron/tasks/remind");
      const cron1 = await httpRequest(`${BASE_URL}/api/cron/tasks/remind`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${CRON_SECRET}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ batchSize: 20 }),
      });
      let cronBody: { team?: { sent: number } } = {};
      try {
        cronBody = cron1.text ? (JSON.parse(cron1.text) as { team?: { sent: number } }) : {};
      } catch {
        cronBody = {};
      }
      if (cron1.status < 200 || cron1.status >= 300) fail(`HTTP cron ${cron1.status}`);
      if (!cronBody.team) fail("HTTP cron missing team stats");
      ok(`HTTP cron team.sent=${cronBody.team.sent}`);
    } else {
      ok("CRON_SECRET unset — skipped HTTP cron (service cron already checked)");
    }

    await prisma.siteFeatureFlag.update({
      where: { key: "team_tasks" },
      data: { enabled: false, updatedAt: new Date() },
    });
    await new Promise((r) => setTimeout(r, 6000));
    const disabled = await api(ceoCookie, "/api/team-tasks");
    await prisma.siteFeatureFlag.update({
      where: { key: "team_tasks" },
      data: { enabled: true, updatedAt: new Date() },
    });
    if (disabled.status !== 403) {
      fail(`flag-off CEO list expected 403 got ${disabled.status} ${disabled.text}`);
    }
    const err = (disabled.json as { error?: string }).error;
    if (err !== "FEATURE_DISABLED") fail(`flag-off error observed=${err}`);
    ok("CEO API 403 FEATURE_DISABLED when team_tasks off");

    console.log("TEAM TASKS STAGE 3 LIVE PASSED");
  } finally {
    const files = await prisma.teamTaskFile.findMany({
      where: { task: { createdById: { in: ids.users } } },
      select: { path: true },
    });
    await prisma.teamTask.deleteMany({
      where: {
        OR: [
          { createdById: { in: ids.users } },
          { assigneeId: { in: ids.users } },
        ],
      },
    });
    await prisma.departmentOperator.deleteMany({ where: { departmentId: ids.dept } });
    await prisma.department.delete({ where: { id: ids.dept } }).catch(() => undefined);
    await prisma.otpChallenge.deleteMany({
      where: { mobile: { in: [ceo.mobile, manager.mobile, staff.mobile, outsider.mobile, external.mobile] } },
    });
    await prisma.user.deleteMany({ where: { id: { in: ids.users } } });
    const storage = getStorageProvider();
    for (const row of files) {
      await storage.delete(row.path);
      console.log(`cleanup file row path=${row.path}`);
    }
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
