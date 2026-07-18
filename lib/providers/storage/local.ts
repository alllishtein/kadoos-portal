import { mkdir, unlink, writeFile, access } from "node:fs/promises";
import path from "node:path";

import type { StorageProvider, StoredFile } from "./types";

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
  // Static subfolder segments + ignore marker for NFT/Turbopack tracing.
  return path.join(
    /* turbopackIgnore: true */ process.cwd(),
    "storage",
    "uploads",
  );
}

export function createLocalStorageProvider(): StorageProvider {
  const root = getRoot();

  return {
    resolveAbsolute(relativePath: string) {
      const normalized = relativePath.replace(/^[/\\]+/, "");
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
        relativePath: relativePath.replace(/^[/\\]+/, ""),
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
  };
}
