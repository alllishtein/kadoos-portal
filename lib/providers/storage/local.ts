import { access, mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import { normalizeStorageKey } from "./paths";
import type { PresignedDownloadOptions, StorageProvider, StoredFile } from "./types";

function getRoot(): string {
  const configured = process.env.STORAGE_LOCAL_ROOT?.trim();
  if (configured && path.isAbsolute(configured)) {
    return configured;
  }
  if (configured) {
    return path.join(
      /* turbopackIgnore: true */ process.cwd(),
      configured,
    );
  }
  return path.join(
    /* turbopackIgnore: true */ process.cwd(),
    "storage",
    "uploads",
  );
}

export function createLocalStorageProvider(): StorageProvider {
  const root = getRoot();

  return {
    mode: "local",

    resolveAbsolute(relativePath: string) {
      const normalized = normalizeStorageKey(relativePath);
      const absolute = path.resolve(root, normalized);
      if (!absolute.startsWith(path.resolve(root))) {
        throw new Error("Invalid storage path");
      }
      return absolute;
    },

    async save(relativePath: string, data: Buffer): Promise<StoredFile> {
      const absolutePath = this.resolveAbsolute(relativePath);
      await mkdir(path.dirname(absolutePath), { recursive: true });
      await writeFile(absolutePath, data);
      return {
        relativePath: normalizeStorageKey(relativePath),
        absolutePath,
        sizeBytes: data.byteLength,
      };
    },

    async delete(relativePath: string) {
      const absolutePath = this.resolveAbsolute(relativePath);
      try {
        await unlink(absolutePath);
      } catch (error) {
        const code = (error as NodeJS.ErrnoException).code;
        if (code !== "ENOENT") throw error;
      }
    },

    async exists(relativePath: string) {
      try {
        await access(this.resolveAbsolute(relativePath));
        return true;
      } catch {
        return false;
      }
    },

    async read(relativePath: string) {
      return readFile(this.resolveAbsolute(relativePath));
    },

    async getPresignedDownloadUrl(
      relativePath: string,
      options?: PresignedDownloadOptions,
    ): Promise<string> {
      void relativePath;
      void options;
      throw new Error("Presigned URLs are not supported for local storage");
    },
  };
}
