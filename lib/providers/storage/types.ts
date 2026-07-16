export type StoredFile = {
  /** Relative path from STORAGE_LOCAL_ROOT, e.g. recruitment/{id}/resume-xxx.pdf */
  relativePath: string;
  absolutePath: string;
  sizeBytes: number;
};

export type StorageProvider = {
  save(
    relativePath: string,
    data: Buffer,
  ): Promise<StoredFile>;
  delete(relativePath: string): Promise<void>;
  resolveAbsolute(relativePath: string): string;
  exists(relativePath: string): Promise<boolean>;
};
