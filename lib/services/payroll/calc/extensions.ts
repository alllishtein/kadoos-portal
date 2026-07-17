import type { ExtensionHookContext, SnapshotItem } from "./types";

/**
 * Extension point for future statutory plugins (tax tables, etc.).
 * P2: always returns an empty list — no Iranian formulas.
 */
export function applyExtensionHooks(
  ctx: ExtensionHookContext,
): SnapshotItem[] {
  void ctx;
  return [];
}
