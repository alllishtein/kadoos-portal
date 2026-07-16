import { createLocalStorageProvider } from "./local";
import type { StorageProvider } from "./types";

let cached: StorageProvider | null = null;

export function getStorageProvider(): StorageProvider {
  if (cached) return cached;
  const provider = (process.env.STORAGE_PROVIDER ?? "local").toLowerCase();
  if (provider !== "local") {
    // Phase 1: local only
    console.warn(
      `[storage] STORAGE_PROVIDER=${provider} not implemented; using local`,
    );
  }
  cached = createLocalStorageProvider();
  return cached;
}

export type { StorageProvider, StoredFile } from "./types";
