/**
 * Stage 4 RBAC smoke — SUPER_ADMIN / CEO allowed, EXTERNAL_USER FORBIDDEN.
 * Run: npx tsx scripts/rbac-verify-cms-media-pages.ts
 */
import { config } from "dotenv";
import { PrismaClient, Role } from "@prisma/client";

import { SYSTEM_APP_ROLE_CODES } from "../lib/auth/permissions/legacy-map";
import { saveCertificatesCatalog } from "../lib/services/website/certificates-admin";
import { WebsiteServiceError } from "../lib/services/website/errors";
import { uploadWebsiteMedia } from "../lib/services/website/media/mutations";

config({ path: ".env" });

const prisma = new PrismaClient();
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

async function roleId(role: Role) {
  const code = SYSTEM_APP_ROLE_CODES[role];
  const row = await prisma.appRole.findUnique({ where: { code } });
  if (!row) throw new Error(`Missing AppRole ${code}`);
  return row.id;
}

async function main() {
  const stamp = Date.now();
  const sa = await prisma.user.create({
    data: {
      mobile: `09${String(stamp).slice(-9)}`,
      name: "RBAC SA",
      role: "SUPER_ADMIN",
      appRoleId: await roleId("SUPER_ADMIN"),
    },
  });
  const ext = await prisma.user.create({
    data: {
      mobile: `09${String(stamp + 1).slice(-9)}`,
      name: "RBAC EXT",
      role: "EXTERNAL_USER",
      appRoleId: await roleId("EXTERNAL_USER"),
    },
  });
  const ceo = await prisma.user.create({
    data: {
      mobile: `09${String(stamp + 2).slice(-9)}`,
      name: "RBAC CEO",
      role: "MANAGING_DIRECTOR",
      appRoleId: await roleId("MANAGING_DIRECTOR"),
    },
  });

  let mediaId: string | null = null;
  try {
    const saActor = { id: sa.id, role: sa.role, appRoleId: sa.appRoleId };
    const extActor = { id: ext.id, role: ext.role, appRoleId: ext.appRoleId };
    const ceoActor = { id: ceo.id, role: ceo.role, appRoleId: ceo.appRoleId };

    const media = await uploadWebsiteMedia(saActor, {
      filename: "rbac.png",
      mimeType: "image/png",
      bytes: PNG,
      folder: "/blog",
    });
    mediaId = media.id;
    console.log(`OK: SUPER_ADMIN upload ${media.id}`);

    try {
      await uploadWebsiteMedia(extActor, {
        filename: "nope.png",
        mimeType: "image/png",
        bytes: PNG,
        folder: "/blog",
      });
      throw new Error("EXTERNAL_USER upload should FORBIDDEN");
    } catch (err) {
      if (!(err instanceof WebsiteServiceError) || err.code !== "FORBIDDEN") {
        throw err;
      }
      console.log("OK: EXTERNAL_USER upload FORBIDDEN");
    }

    try {
      await saveCertificatesCatalog(extActor, { items: [] });
      throw new Error("EXTERNAL_USER certificates should FORBIDDEN");
    } catch (err) {
      if (!(err instanceof WebsiteServiceError) || err.code !== "FORBIDDEN") {
        throw err;
      }
      console.log("OK: EXTERNAL_USER certificates FORBIDDEN");
    }

    await saveCertificatesCatalog(ceoActor, { items: [] });
    console.log("OK: MANAGING_DIRECTOR certificates allowed");

    console.log("CMS_RBAC_REGRESSION_OK");
  } finally {
    if (mediaId) {
      await prisma.websiteMedia
        .update({ where: { id: mediaId }, data: { deletedAt: new Date() } })
        .catch(() => undefined);
    }
    await prisma.user
      .deleteMany({ where: { id: { in: [sa.id, ext.id, ceo.id] } } })
      .catch(() => undefined);
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
