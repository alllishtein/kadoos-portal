/**
 * Website CMS publish notification hooks.
 * Uses existing notifications platform (Option A — after domain TX commits).
 * Does not modify notification dispatch / providers / preferences.
 */

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  recipientIds,
  safeEmitNotification,
} from "@/lib/services/notifications/safe-emit";

type PublishNotifyShape = {
  id: string;
  kind: "BLOG" | "NEWS" | "PAGE";
  slug: string;
  title: string;
};

async function listWebsitePublishRecipientIds(): Promise<string[]> {
  const users = await prisma.user.findMany({
    where: {
      isActive: true,
      role: "SUPER_ADMIN",
    },
    select: { id: true },
  });
  return users.map((u) => u.id);
}

function contentHref(shape: PublishNotifyShape): string {
  if (shape.kind === "BLOG") return `/admin/website/blog`;
  if (shape.kind === "NEWS") return `/admin/website/news`;
  return `/admin/website/pages`;
}

/**
 * Call only after publish TX commits successfully.
 * Recipients: other SUPER_ADMINs (exclude actor). IN_APP via catalog defaults.
 */
export function notifyWebsiteContentPublished(
  content: PublishNotifyShape,
  actor: Actor,
) {
  void (async () => {
    const roleIds = await listWebsitePublishRecipientIds();
    const recipients = recipientIds(roleIds, actor.id);
    if (recipients.length === 0) return;

    safeEmitNotification({
      recipientUserIds: recipients,
      eventKey: "WEBSITE_CONTENT_PUBLISHED",
      channels: ["IN_APP"],
      vars: {
        title: content.title,
        kind: content.kind,
        slug: content.slug,
      },
      entityType:
        content.kind === "PAGE" ? "WebsitePage" : "WebsitePost",
      entityId: content.id,
      href: contentHref(content),
      actorUserId: actor.id,
      payload: {
        kind: content.kind,
        slug: content.slug,
        title: content.title,
      },
    });
  })().catch((err) => console.error("[website.notify.published]", err));
}
