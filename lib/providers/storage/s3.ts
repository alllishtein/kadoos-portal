import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { Readable } from "node:stream";

import {
  getS3PresignedTtlSeconds,
  loadS3StorageConfig,
  type S3StorageConfig,
} from "./config";
import { normalizeStorageKey } from "./paths";
import type {
  PresignedDownloadOptions,
  StorageProvider,
  StoredFile,
} from "./types";

async function streamToBuffer(body: unknown): Promise<Buffer> {
  if (!body) return Buffer.alloc(0);
  if (Buffer.isBuffer(body)) return body;
  if (body instanceof Uint8Array) return Buffer.from(body);
  if (body instanceof Readable) {
    const chunks: Buffer[] = [];
    for await (const chunk of body) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
  }
  if (
    typeof (body as { transformToByteArray?: () => Promise<Uint8Array> })
      .transformToByteArray === "function"
  ) {
    const bytes = await (
      body as { transformToByteArray: () => Promise<Uint8Array> }
    ).transformToByteArray();
    return Buffer.from(bytes);
  }
  throw new Error("Unsupported S3 response body");
}

function buildContentDisposition(
  disposition: "attachment" | "inline",
  fileName?: string,
): string | undefined {
  if (!fileName) return disposition;
  return `${disposition}; filename*=UTF-8''${encodeURIComponent(fileName)}`;
}

export function createS3StorageProvider(
  config: S3StorageConfig = loadS3StorageConfig(),
): StorageProvider {
  const client = new S3Client({
    region: config.region,
    endpoint: config.endpoint,
    forcePathStyle: config.forcePathStyle,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  });

  const objectUri = (key: string) => `s3://${config.bucket}/${key}`;

  return {
    mode: "s3",

    resolveAbsolute(relativePath: string) {
      return objectUri(normalizeStorageKey(relativePath));
    },

    async save(relativePath: string, data: Buffer): Promise<StoredFile> {
      const key = normalizeStorageKey(relativePath);
      await client.send(
        new PutObjectCommand({
          Bucket: config.bucket,
          Key: key,
          Body: data,
        }),
      );
      return {
        relativePath: key,
        absolutePath: objectUri(key),
        sizeBytes: data.byteLength,
      };
    },

    async delete(relativePath: string) {
      const key = normalizeStorageKey(relativePath);
      await client.send(
        new DeleteObjectCommand({
          Bucket: config.bucket,
          Key: key,
        }),
      );
    },

    async exists(relativePath: string) {
      const key = normalizeStorageKey(relativePath);
      try {
        await client.send(
          new HeadObjectCommand({
            Bucket: config.bucket,
            Key: key,
          }),
        );
        return true;
      } catch (error) {
        const status = (error as { $metadata?: { httpStatusCode?: number } })
          .$metadata?.httpStatusCode;
        if (status === 404) return false;
        const name = (error as { name?: string }).name;
        if (name === "NotFound" || name === "NoSuchKey") return false;
        throw error;
      }
    },

    async read(relativePath: string): Promise<Buffer> {
      const key = normalizeStorageKey(relativePath);
      const response = await client.send(
        new GetObjectCommand({
          Bucket: config.bucket,
          Key: key,
        }),
      );
      return streamToBuffer(response.Body);
    },

    async getPresignedDownloadUrl(
      relativePath: string,
      options: PresignedDownloadOptions = {},
    ): Promise<string> {
      const key = normalizeStorageKey(relativePath);
      const disposition = options.disposition ?? "attachment";
      const command = new GetObjectCommand({
        Bucket: config.bucket,
        Key: key,
        ResponseContentType: options.mimeType,
        ResponseContentDisposition: buildContentDisposition(
          disposition,
          options.fileName,
        ),
      });
      return getSignedUrl(client, command, {
        expiresIn: getS3PresignedTtlSeconds(),
      });
    },
  };
}
