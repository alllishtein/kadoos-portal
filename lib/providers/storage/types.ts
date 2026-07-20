export type StorageProviderMode = "local" | "s3";

export type StoredFile = {
  /** Relative object key, e.g. recruitment/{id}/resume-xxx.pdf */
  relativePath: string;
  /** Local absolute path, or s3://bucket/key for object storage */
  absolutePath: string;
  sizeBytes: number;
};

export type PresignedDownloadOptions = {
  expiresInSeconds?: number;
  fileName?: string;
  mimeType?: string;
  disposition?: "attachment" | "inline";
};

export type StorageProvider = {
  readonly mode: StorageProviderMode;
  save(relativePath: string, data: Buffer): Promise<StoredFile>;
  delete(relativePath: string): Promise<void>;
  /** Local: filesystem path. S3: s3://bucket/key URI (not for direct reads). */
  resolveAbsolute(relativePath: string): string;
  exists(relativePath: string): Promise<boolean>;
  read(relativePath: string): Promise<Buffer>;
  getPresignedDownloadUrl(
    relativePath: string,
    options?: PresignedDownloadOptions,
  ): Promise<string>;
};
