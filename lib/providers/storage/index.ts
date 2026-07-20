import { createLocalStorageProvider } from "./local";
import { createS3StorageProvider } from "./s3";
import type { StorageProvider } from "./types";

let cached: StorageProvider | null = null;

export function getStorageProvider(): StorageProvider {
  if (cached) return cached;

  const provider = (process.env.STORAGE_PROVIDER ?? "local").toLowerCase();
  if (provider === "s3") {
    cached = createS3StorageProvider();
    return cached;
  }
  if (provider !== "local") {
    throw new Error(
      `[storage] Unknown STORAGE_PROVIDER=${provider}; expected "local" or "s3"`,
    );
  }

  cached = createLocalStorageProvider();
  return cached;
}

export type {
  PresignedDownloadOptions,
  StorageProvider,
  StorageProviderMode,
  StoredFile,
} from "./types";
