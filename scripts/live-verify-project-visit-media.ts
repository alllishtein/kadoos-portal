/**
 * Stage 3 — project + site-visit media (upload / inline preview / delete).
 * Requires local Postgres + `npm run dev` on BASE_URL (default :3000).
 * Run: npx tsx scripts/live-verify-project-visit-media.ts
 */
import { createHash } from "node:crypto";
import http from "node:http";
import https from "node:https";
import { URL } from "node:url";

import { config } from "dotenv";
import { PrismaClient, Role } from "@prisma/client";

import { SYSTEM_APP_ROLE_CODES } from "../lib/auth/permissions/legacy-map";

config({ path: ".env" });

const REQUEST_TIMEOUT_MS = 15 * 60 * 1000;
const BASE_URL = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const AUTH_SECRET = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;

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
  } = {},
): Promise<{ status: number; json: unknown; text: string; buffer: Buffer; headers: http.IncomingHttpHeaders }> {
  const method = (init.method ?? "GET").toUpperCase();
  console.log(`… ${method} ${path}`);
  const headers: Record<string, string> = { cookie };
  if (init.contentType) headers["Content-Type"] = init.contentType;
  else if (init.body && !headers["Content-Type"]) {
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
  return {
    status: res.status,
    json,
    text: res.text,
    buffer: res.buffer,
    headers: res.headers,
  };
}

function multipartFile(
  field: string,
  fileName: string,
  mime: string,
  content: Buffer,
): { body: Buffer; contentType: string } {
  const boundary = `----media${Date.now()}${Math.random().toString(16).slice(2)}`;
  const body = Buffer.concat([
    Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="${field}"; filename="${fileName}"\r\nContent-Type: ${mime}\r\n\r\n`,
    ),
    content,
    Buffer.from(`\r\n--${boundary}--\r\n`),
  ]);
  return { body, contentType: `multipart/form-data; boundary=${boundary}` };
}

/** Minimal valid 1×1 PNG */
const PNG_1X1 = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

async function ensureRole(role: Role) {
  const code = SYSTEM_APP_ROLE_CODES[role];
  const appRole = await prisma.appRole.findUnique({ where: { code } });
  if (!appRole) fail(`Missing AppRole ${code}`);
  return appRole;
}

async function waitForHealth(attempts = 30) {
  for (let i = 1; i <= attempts; i++) {
    console.log(`… health attempt ${i}/${attempts}`);
    try {
      const health = await httpRequest(`${BASE_URL}/api/health`);
      if (health.status === 200) {
        ok(`dev server ${BASE_URL}`);
        return;
      }
      console.log(`  status=${health.status}`);
    } catch (e) {
      console.log(`  ${e instanceof Error ? e.message : String(e)}`);
    }
    await new Promise((r) => setTimeout(r, 5000));
  }
  fail(`Dev server not reachable at ${BASE_URL}/api/health — start npm run dev`);
}

async function main() {
  await waitForHealth();

  const applied = await prisma.$queryRaw<Array<{ migration_name: string }>>`
    SELECT migration_name FROM _prisma_migrations
    WHERE migration_name = '20260829153000_project_attachment_media'
  `;
  if (applied.length !== 1) {
    fail("migration 20260829153000_project_attachment_media not in applied set");
  }
  ok("migration 20260829153000_project_attachment_media applied");

  const table = await prisma.$queryRaw<Array<{ exists: boolean }>>`
    SELECT EXISTS (
      SELECT 1 FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = 'ProjectAttachment'
    ) AS exists
  `;
  if (!table[0]?.exists) fail("ProjectAttachment table missing");
  ok("ProjectAttachment table exists");

  await prisma.siteFeatureFlag.upsert({
    where: { key: "organizations" },
    create: { key: "organizations", enabled: true, updatedAt: new Date() },
    update: { enabled: true, updatedAt: new Date() },
  });
  await prisma.siteFeatureFlag.upsert({
    where: { key: "operations" },
    create: { key: "operations", enabled: true, updatedAt: new Date() },
    update: { enabled: true, updatedAt: new Date() },
  });
  ok("organizations + operations flags enabled");

  const stamp = Date.now();
  const mobile = `09${String(stamp).slice(-9)}`;
  const adminRole = await ensureRole("SUPER_ADMIN");
  const admin = await prisma.user.create({
    data: {
      mobile,
      name: "MEDIA3 Admin",
      role: "SUPER_ADMIN",
      appRoleId: adminRole.id,
    },
  });

  const cookie = await loginAs(mobile);
  ok(`logged in as ${mobile}`);

  // Warm new routes (Turbopack first compile)
  await api(cookie, "/api/admin/organizations/projects?page=1&pageSize=1");
  ok("warmed projects API");

  const projectRes = await api(cookie, "/api/admin/organizations/projects", {
    method: "POST",
    body: JSON.stringify({
      name: `MEDIA-PROJ-${stamp}`,
      code: `MTRK-${stamp}`,
      companyId: null,
    }),
  });
  if (projectRes.status !== 201 && projectRes.status !== 200) {
    fail(`create project: ${projectRes.status} ${projectRes.text}`);
  }
  const projectJson = projectRes.json as { project?: { id: string } };
  const projectId = projectJson.project?.id;
  if (!projectId) fail("create project missing id");
  ok(`project created ${projectId}`);

  const pngPart = multipartFile("file", "live-verify.png", "image/png", PNG_1X1);
  const uploadProj = await api(
    cookie,
    `/api/admin/organizations/projects/${projectId}/files`,
    {
      method: "POST",
      body: pngPart.body,
      contentType: pngPart.contentType,
    },
  );
  if (uploadProj.status !== 201) {
    fail(`project upload: ${uploadProj.status} ${uploadProj.text}`);
  }
  const uploadedProj = uploadProj.json as {
    project?: { attachments?: Array<{ id: string; mimeType: string | null }> };
  };
  const projFileId = uploadedProj.project?.attachments?.[0]?.id;
  if (!projFileId) fail("project upload missing attachment id");
  ok(`project file uploaded ${projFileId}`);

  const listProj = await api(
    cookie,
    `/api/admin/organizations/projects/${projectId}/files`,
  );
  if (listProj.status !== 200) fail(`list project files: ${listProj.status}`);
  const listJson = listProj.json as { files?: unknown[] };
  if (!Array.isArray(listJson.files) || listJson.files.length < 1) {
    fail("project files list empty");
  }
  ok(`project files list count=${listJson.files.length}`);

  const inlineProj = await api(
    cookie,
    `/api/admin/organizations/projects/files/${projFileId}?disposition=inline`,
  );
  if (inlineProj.status !== 200) {
    fail(`project inline preview: ${inlineProj.status}`);
  }
  const inlineCt = String(inlineProj.headers["content-type"] ?? "");
  const inlineDisp = String(inlineProj.headers["content-disposition"] ?? "");
  if (!inlineCt.includes("image/png")) {
    fail(`expected image/png, got ${inlineCt}`);
  }
  if (!inlineDisp.includes("inline")) {
    fail(`expected inline disposition, got ${inlineDisp}`);
  }
  if (inlineProj.buffer.byteLength < 10) fail("inline body too small");
  ok(
    `project inline preview ${inlineCt} bytes=${inlineProj.buffer.byteLength}`,
  );

  // Idempotent re-list
  const listAgain = await api(
    cookie,
    `/api/admin/organizations/projects/${projectId}/files`,
  );
  const againJson = listAgain.json as { files?: unknown[] };
  if (againJson.files?.length !== listJson.files.length) {
    fail("project file list changed on re-list (unexpected side effect)");
  }
  ok("project list idempotent");

  // --- Site visit media ---
  const visitRes = await api(cookie, "/api/admin/site-visits", {
    method: "POST",
    body: JSON.stringify({
      projectId,
      disciplines: ["STRUCTURE"],
      scheduledAt: new Date().toISOString(),
      summary: "media live verify",
    }),
  });
  if (visitRes.status !== 201 && visitRes.status !== 200) {
    fail(`create visit: ${visitRes.status} ${visitRes.text}`);
  }
  const visitJson = visitRes.json as {
    siteVisit?: { id: string };
    id?: string;
  };
  const visitId = visitJson.siteVisit?.id ?? visitJson.id;
  if (!visitId) fail(`create visit missing id: ${visitRes.text}`);
  ok(`site visit created ${visitId}`);

  await api(cookie, `/api/admin/site-visits/${visitId}/report`, {
    method: "PUT",
    body: JSON.stringify({ notes: "گزارش تست رسانه" }),
  }).then((r) => {
    // some routes use POST
    return r;
  });

  let reportRes = await api(cookie, `/api/admin/site-visits/${visitId}/report`, {
    method: "PUT",
    body: JSON.stringify({ notes: "گزارش تست رسانه" }),
  });
  if (reportRes.status >= 400) {
    reportRes = await api(cookie, `/api/admin/site-visits/${visitId}/report`, {
      method: "POST",
      body: JSON.stringify({ notes: "گزارش تست رسانه" }),
    });
  }
  if (reportRes.status >= 400) {
    fail(`upsert report: ${reportRes.status} ${reportRes.text}`);
  }
  ok("site visit report saved");

  const visitPng = multipartFile(
    "file",
    "visit-live.png",
    "image/png",
    PNG_1X1,
  );
  const uploadVisit = await api(
    cookie,
    `/api/admin/site-visits/${visitId}/report/files`,
    {
      method: "POST",
      body: visitPng.body,
      contentType: visitPng.contentType,
    },
  );
  if (uploadVisit.status !== 201) {
    fail(`visit upload: ${uploadVisit.status} ${uploadVisit.text}`);
  }
  const visitUploadJson = uploadVisit.json as {
    siteVisit?: {
      report?: { attachments?: Array<{ id: string }> };
    };
  };
  const visitFileId =
    visitUploadJson.siteVisit?.report?.attachments?.[0]?.id ??
    (
      await prisma.siteVisitAttachment.findFirst({
        where: { report: { siteVisitId: visitId } },
        orderBy: { createdAt: "desc" },
        select: { id: true },
      })
    )?.id;
  if (!visitFileId) fail("visit upload missing attachment id");
  ok(`visit file uploaded ${visitFileId}`);

  const inlineVisit = await api(
    cookie,
    `/api/admin/site-visits/files/${visitFileId}?disposition=inline`,
  );
  if (inlineVisit.status !== 200) {
    fail(`visit inline: ${inlineVisit.status}`);
  }
  const visitCt = String(inlineVisit.headers["content-type"] ?? "");
  if (!visitCt.includes("image/png")) fail(`visit inline ct=${visitCt}`);
  ok(`visit inline preview ${visitCt} bytes=${inlineVisit.buffer.byteLength}`);

  // Reject oversized / bad type lightly: empty webm name with wrong mime path —
  // send a tiny file claiming mp4 (content is png) — MIME allowlist may accept video/mp4
  // Better: reject .exe
  const badPart = multipartFile(
    "file",
    "evil.exe",
    "application/octet-stream",
    Buffer.from("MZ"),
  );
  const badUpload = await api(
    cookie,
    `/api/admin/organizations/projects/${projectId}/files`,
    {
      method: "POST",
      body: badPart.body,
      contentType: badPart.contentType,
    },
  );
  if (badUpload.status < 400) {
    fail(`expected reject for .exe, got ${badUpload.status}`);
  }
  ok(`rejected invalid type status=${badUpload.status}`);

  // Delete visit file
  const delVisit = await api(
    cookie,
    `/api/admin/site-visits/${visitId}/report/files/${visitFileId}`,
    { method: "DELETE" },
  );
  if (delVisit.status >= 400) {
    // alternate path
    fail(`delete visit file: ${delVisit.status} ${delVisit.text}`);
  }
  const goneVisit = await prisma.siteVisitAttachment.findUnique({
    where: { id: visitFileId },
  });
  if (goneVisit) fail("visit attachment still in DB after delete");
  ok("visit file deleted");

  // Delete project file
  const delProj = await api(
    cookie,
    `/api/admin/organizations/projects/${projectId}/files/${projFileId}`,
    { method: "DELETE" },
  );
  if (delProj.status >= 400) {
    fail(`delete project file: ${delProj.status} ${delProj.text}`);
  }
  const goneProj = await prisma.projectAttachment.findUnique({
    where: { id: projFileId },
  });
  if (goneProj) fail("project attachment still in DB after delete");
  ok("project file deleted");

  // Cleanup entities
  await prisma.siteVisitEvent.deleteMany({ where: { siteVisitId: visitId } });
  await prisma.siteVisitReport.deleteMany({ where: { siteVisitId: visitId } });
  await prisma.siteVisitParticipant.deleteMany({
    where: { siteVisitId: visitId },
  });
  await prisma.siteVisit.delete({ where: { id: visitId } });
  await prisma.projectAttachment.deleteMany({ where: { projectId } });
  await prisma.project.delete({ where: { id: projectId } });
  await prisma.otpChallenge.deleteMany({ where: { mobile } });
  await prisma.user.delete({ where: { id: admin.id } });
  ok("cleanup");

  console.log("PROJECT_VISIT_MEDIA_LIVE_VERIFY_OK");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
