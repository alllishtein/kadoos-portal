/**
 * Stage 3 — Website CMS media / custom pages / certificates.
 * Requires local Postgres + `npm run dev` (default BASE_URL :3001 — :3000 often Grafana here).
 * Run: npx tsx scripts/live-verify-cms-media-pages-certificates.ts
 */
import http from "node:http";
import https from "node:https";
import { URL } from "node:url";

import { config } from "dotenv";
import { PrismaClient, Role } from "@prisma/client";

import { SYSTEM_APP_ROLE_CODES } from "../lib/auth/permissions/legacy-map";
import { saveCertificatesCatalog } from "../lib/services/website/certificates-admin";
import { getCertificatesContent } from "../lib/services/website/certificates-loader";
import { WebsiteServiceError } from "../lib/services/website/errors";
import { uploadWebsiteMedia } from "../lib/services/website/media/mutations";
import {
  upsertWebsitePage,
  upsertWebsiteSection,
} from "../lib/services/website/pages/mutations";
import {
  createWebsitePost,
  softDeleteWebsitePost,
} from "../lib/services/website/posts/mutations";

config({ path: ".env" });

/** First Turbopack compile can exceed fetch/undici defaults — use long HTTP timeout. */
const REQUEST_TIMEOUT_MS = 15 * 60 * 1000;
const BASE_URL = process.env.BASE_URL ?? "http://127.0.0.1:3001";

const prisma = new PrismaClient();

const PNG_1X1 = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

function fail(msg: string): never {
  console.error(`FAIL: ${msg}`);
  process.exit(1);
}

function ok(msg: string) {
  console.log(`OK: ${msg}`);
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
            httpRequest(new URL(location, urlStr).toString(), {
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

async function ensureRole(role: Role) {
  const code = SYSTEM_APP_ROLE_CODES[role];
  const appRole = await prisma.appRole.findUnique({ where: { code } });
  if (!appRole) fail(`Missing AppRole ${code} — run seed`);
  return appRole;
}

async function main() {
  const stamp = Date.now();
  const slug = `cms-verify-${stamp}`;
  const postSlug = `cms-blog-${stamp}`;
  const certId = `cert-verify-${stamp}`;
  let userId: string | null = null;
  let mediaId: string | null = null;
  let pageId: string | null = null;
  let postId: string | null = null;
  let priorCertItems: unknown = null;

  try {
    console.log(`… warm ${BASE_URL}/api/health`);
    const health = await httpRequest(`${BASE_URL}/api/health`).catch((err) => {
      fail(`Dev server not reachable at ${BASE_URL}/api/health — ${err}`);
    });
    if (health.status !== 200) {
      fail(`health ${health.status}: ${health.text.slice(0, 200)}`);
    }
    ok(`dev server ${BASE_URL}`);

    await prisma.siteFeatureFlag.upsert({
      where: { key: "website" },
      create: { key: "website", enabled: true, updatedAt: new Date() },
      update: { enabled: true, updatedAt: new Date() },
    });
    ok("website site feature enabled");

    const adminRole = await ensureRole("SUPER_ADMIN");
    const mobile = `09${String(stamp).slice(-9)}`;
    const user = await prisma.user.create({
      data: {
        mobile,
        name: "CMS Stage3 Verify",
        role: "SUPER_ADMIN",
        appRoleId: adminRole.id,
      },
    });
    userId = user.id;
    const actor = {
      id: user.id,
      role: user.role,
      appRoleId: user.appRoleId,
    };
    ok(`actor ${mobile}`);

    // --- Media upload (service = same path as Server Action) ---
    const media = await uploadWebsiteMedia(actor, {
      filename: "cms-verify.png",
      mimeType: "image/png",
      bytes: PNG_1X1,
      folder: "/blog",
      altText: "verify",
    });
    mediaId = media.id;
    ok(`media uploaded id=${media.id} path=${media.storagePath}`);

    console.log(`… GET /api/website/media/${media.id}`);
    const mediaGet = await httpRequest(
      `${BASE_URL}/api/website/media/${media.id}`,
    );
    if (mediaGet.status !== 200) {
      fail(`public media GET ${mediaGet.status}`);
    }
    if (mediaGet.buffer.length < 10) fail("public media body empty");
    const ct = String(mediaGet.headers["content-type"] ?? "");
    if (!ct.includes("image/png")) fail(`media content-type ${ct}`);
    ok(`anonymous media GET ${mediaGet.status} bytes=${mediaGet.buffer.length}`);

    // --- Blog post with cover + body image markdown ---
    const post = await createWebsitePost(actor, {
      kind: "BLOG",
      slug: postSlug,
      title: `تأیید CMS ${stamp}`,
      summary: "پست تست Stage 3 برای تصویر کاور و متن.",
      body: [
        "پاراگراف اول.",
        `![verify](/api/website/media/${media.id})`,
        "پاراگراف بعد از تصویر.",
      ],
      status: "PUBLISHED",
      locale: "fa",
      coverMediaId: media.id,
      coverLabel: "کاور تست",
    });
    postId = post.id;
    ok(`blog post created ${post.slug} cover=${post.coverMediaId}`);

    console.log(`… warm GET /blog/${postSlug}`);
    const blogRes = await httpRequest(`${BASE_URL}/blog/${postSlug}`, {
      followRedirects: true,
    });
    if (blogRes.status !== 200) fail(`blog page ${blogRes.status}`);
    if (!blogRes.text.includes(`/api/website/media/${media.id}`)) {
      fail("blog HTML missing media URL");
    }
    ok(`blog public page 200 includes media URL`);

    // --- Custom page with content blocks ---
    try {
      await upsertWebsitePage(actor, {
        slug: "about",
        title: "Should fail",
        pageKind: "SYSTEM",
        status: "DRAFT",
        locale: "fa",
      });
      fail("reserved slug about should CONFLICT");
    } catch (err) {
      if (!(err instanceof WebsiteServiceError) || err.code !== "CONFLICT") {
        fail(`reserved slug expected CONFLICT got ${String(err)}`);
      }
      ok("reserved SYSTEM slug about → CONFLICT");
    }

    const page = await upsertWebsitePage(actor, {
      slug,
      title: `صفحه سفارشی ${stamp}`,
      pageKind: "SYSTEM",
      status: "PUBLISHED",
      locale: "fa",
    });
    pageId = page.id;
    await upsertWebsiteSection(actor, {
      pageId: page.id,
      key: "main",
      title: "بخش اصلی",
      sortOrder: 0,
      isVisible: true,
      data: {
        type: "content",
        heading: "عنوان بلوک تأیید",
        body: "متن بلوک سفارشی Stage 3.\n\nپاراگراف دوم.",
        mediaId: media.id,
        imageAlt: "verify block",
        imageCaption: "کپشن تست",
      },
    });
    ok(`custom page published /${slug}`);

    console.log(`… GET /${slug} (anonymous)`);
    const customRes = await httpRequest(`${BASE_URL}/${slug}`);
    if (customRes.status >= 300 && customRes.status < 400) {
      const loc = String(customRes.headers.location ?? "");
      fail(`custom page redirected to ${loc} (expected anonymous 200)`);
    }
    if (customRes.status !== 200) {
      fail(`custom page ${customRes.status}: ${customRes.text.slice(0, 300)}`);
    }
    if (!customRes.text.includes("عنوان بلوک تأیید")) {
      fail("custom page HTML missing block heading");
    }
    if (!customRes.text.includes(`/api/website/media/${media.id}`)) {
      fail("custom page HTML missing media URL");
    }
    ok(`anonymous /${slug} 200 with blocks + media`);

    // --- Certificates catalog ---
    const existingCertPage = await prisma.websitePage.findFirst({
      where: { slug: "certificates", deletedAt: null },
      select: {
        id: true,
        sections: { where: { key: "catalog" }, select: { data: true } },
      },
    });
    priorCertItems = existingCertPage?.sections[0]?.data ?? null;

    const certTitle = `گواهی تست ${stamp}`;
    const saved = await saveCertificatesCatalog(actor, {
      items: [
        {
          id: certId,
          slug: `cert-${stamp}`,
          code: "V3",
          title: certTitle,
          issuer: "کادوس تست",
          yearLabel: "1403",
          summary: "آیتم Stage 3",
          thumbnailLabel: "نمای گواهی",
          mediaId: media.id,
          downloadHref: `/api/website/media/${media.id}`,
          groupId: null,
        },
      ],
    });
    if (!saved.fromCms) fail("certificates catalog not marked fromCms");
    if (saved.items.length !== 1 || saved.items[0]?.id !== certId) {
      fail(`certificates save unexpected items=${saved.items.length}`);
    }
    ok(`certificates catalog saved items=1`);

    const content = await getCertificatesContent();
    if (content.source !== "cms") fail(`certificates source ${content.source}`);
    if (!content.items.some((i) => i.id === certId && i.previewImageUrl)) {
      fail("certificates loader missing verify item / preview URL");
    }
    ok("certificates loader resolves CMS item + media");

    console.log(`… GET /certificates`);
    const certPage = await httpRequest(`${BASE_URL}/certificates`, {
      followRedirects: true,
    });
    if (certPage.status !== 200) fail(`certificates page ${certPage.status}`);
    if (!certPage.text.includes(certTitle)) {
      fail("certificates HTML missing CMS title");
    }
    ok("public /certificates shows CMS catalog title");

    // Empty catalog must not fall back to static placeholders
    await saveCertificatesCatalog(actor, { items: [] });
    const emptied = await getCertificatesContent();
    if (emptied.source !== "cms") fail("empty catalog should stay cms source");
    if (emptied.items.length !== 0) {
      fail(`empty catalog leaked ${emptied.items.length} items (static fallback?)`);
    }
    ok("empty certificates catalog stays empty (no static fallback)");

    // Idempotent: save same empty twice
    await saveCertificatesCatalog(actor, { items: [] });
    const emptied2 = await getCertificatesContent();
    if (emptied2.items.length !== 0) fail("idempotent empty save failed");
    ok("certificates empty save idempotent");

    console.log("CMS_MEDIA_PAGES_CERTIFICATES_LIVE_VERIFY_OK");
  } finally {
    // Restore prior certificates catalog if we overwrote one
    if (userId) {
      try {
        const actor = await prisma.user.findUnique({ where: { id: userId } });
        if (actor) {
          const a = {
            id: actor.id,
            role: actor.role,
            appRoleId: actor.appRoleId,
          };
          if (priorCertItems && typeof priorCertItems === "object") {
            const items = Array.isArray(priorCertItems)
              ? priorCertItems
              : Array.isArray((priorCertItems as { items?: unknown }).items)
                ? (priorCertItems as { items: unknown[] }).items
                : [];
            await saveCertificatesCatalog(a, { items });
          } else if (priorCertItems === null) {
            // leave empty catalog / page we created — delete page if we created it alone
            await prisma.websiteSection.deleteMany({
              where: { page: { slug: "certificates" }, key: "catalog" },
            });
          }
        }
      } catch (err) {
        console.warn("cleanup certificates:", err);
      }
    }

    if (postId) {
      try {
        if (userId) {
          const actor = await prisma.user.findUnique({ where: { id: userId } });
          if (actor) {
            await softDeleteWebsitePost(
              { id: actor.id, role: actor.role, appRoleId: actor.appRoleId },
              postId,
            );
          }
        }
      } catch {
        await prisma.websitePost.deleteMany({ where: { id: postId } }).catch(() => undefined);
      }
    }

    if (pageId) {
      await prisma.websiteSection.deleteMany({ where: { pageId } }).catch(() => undefined);
      await prisma.websiteRevision.deleteMany({ where: { pageId } }).catch(() => undefined);
      await prisma.websitePage.deleteMany({ where: { id: pageId } }).catch(() => undefined);
    }

    if (mediaId) {
      await prisma.websiteMedia
        .updateMany({ where: { id: mediaId }, data: { deletedAt: new Date() } })
        .catch(() => undefined);
    }

    if (userId) {
      const u = await prisma.user.findUnique({
        where: { id: userId },
        select: { mobile: true },
      });
      if (u?.mobile) {
        await prisma.otpChallenge
          .deleteMany({ where: { mobile: u.mobile } })
          .catch(() => undefined);
      }
      await prisma.user.deleteMany({ where: { id: userId } }).catch(() => undefined);
    }

    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
