/**
 * Ops backfill: ensure every active department has a synced chat room.
 *
 * Usage:
 *   npx tsx scripts/sync-department-chat-rooms.ts
 *
 * Not wired to any request path. Safe to re-run (idempotent).
 */
import "dotenv/config";

import { syncAllDepartmentChatRooms } from "../lib/services/messenger/rooms/sync-department";

async function main() {
  const result = await syncAllDepartmentChatRooms();
  console.log(
    `[sync-department-chat-rooms] synced=${result.synced} failed=${result.failed}`,
  );
  if (result.failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error("[sync-department-chat-rooms]", err);
  process.exitCode = 1;
});
