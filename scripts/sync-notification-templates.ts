/**
 * Idempotent upsert of NotificationTemplate rows from NOTIFICATION_CATALOG.
 * Safe for production redeploy (overwrites subject/title/body from catalog).
 *
 *   npx tsx --tsconfig tsconfig.json scripts/sync-notification-templates.ts
 */
import type { NotificationChannel, NotificationEventKey } from "@prisma/client";

import { prisma } from "../lib/db/prisma";
import { NOTIFICATION_CATALOG } from "../lib/services/notifications/catalog";

async function main() {
  let count = 0;
  for (const eventKey of Object.keys(
    NOTIFICATION_CATALOG,
  ) as NotificationEventKey[]) {
    const entry = NOTIFICATION_CATALOG[eventKey];
    for (const channel of Object.keys(entry.defaults) as NotificationChannel[]) {
      const tpl = entry.defaults[channel as "IN_APP" | "SMS" | "EMAIL"];
      if (!tpl) continue;
      await prisma.notificationTemplate.upsert({
        where: {
          eventKey_channel_locale: {
            eventKey,
            channel,
            locale: "fa",
          },
        },
        update: {
          subject: tpl.subject ?? null,
          titleTemplate: tpl.titleTemplate ?? null,
          bodyTemplate: tpl.bodyTemplate,
          isActive: true,
        },
        create: {
          eventKey,
          channel,
          locale: "fa",
          subject: tpl.subject ?? null,
          titleTemplate: tpl.titleTemplate ?? null,
          bodyTemplate: tpl.bodyTemplate,
          isActive: true,
        },
      });
      count += 1;
    }
  }
  console.log(`SYNC_NOTIFICATION_TEMPLATES_DONE count=${count}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
