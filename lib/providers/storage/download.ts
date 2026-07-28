import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";

import { NextResponse } from "next/server";

import { getStorageProvider } from "./index";

export type PrivateFileDescriptor = {
  relativePath: string;
  absolutePath: string;
  fileName: string;
  mimeType: string;
  sizeBytes?: number;
};

/**
 * After domain ACL succeeds: stream from local disk or redirect to a short-TTL
 * presigned GET URL (ADR-036). Never exposes a durable public object URL.
 */
export async function privateFileDownloadResponse(
  file: PrivateFileDescriptor,
  options?: {
    extraHeaders?: Record<string, string>;
    disposition?: "attachment" | "inline";
    cacheControl?: string;
  },
): Promise<NextResponse> {
  const storage = getStorageProvider();
  const cacheControl = options?.cacheControl ?? "private, no-store";
  const dispositionKind = options?.disposition ?? "attachment";
  const disposition = `${dispositionKind}; filename*=UTF-8''${encodeURIComponent(file.fileName)}`;

  if (storage.mode === "s3") {
    const url = await storage.getPresignedDownloadUrl(file.relativePath, {
      fileName: file.fileName,
      mimeType: file.mimeType,
      disposition: dispositionKind,
    });
    return NextResponse.redirect(url, {
      status: 302,
      headers: {
        "Cache-Control": cacheControl,
        ...options?.extraHeaders,
      },
    });
  }

  const info = await stat(file.absolutePath);
  const nodeStream = createReadStream(file.absolutePath);
  const webStream = Readable.toWeb(nodeStream) as unknown as ReadableStream;

  return new NextResponse(webStream, {
    headers: {
      "Content-Type": file.mimeType,
      "Content-Length": String(info.size),
      "Content-Disposition": disposition,
      "Cache-Control": cacheControl,
      ...options?.extraHeaders,
    },
  });
}

/** Public marketing media — inline disposition; local streams, S3 redirects. */
export async function publicFileInlineResponse(input: {
  relativePath: string;
  mimeType: string;
  fileName: string;
}): Promise<NextResponse> {
  const storage = getStorageProvider();
  const cacheControl =
    "public, max-age=604800, stale-while-revalidate=2592000, immutable";

  if (storage.mode === "s3") {
    const url = await storage.getPresignedDownloadUrl(input.relativePath, {
      expiresInSeconds: 60 * 60,
      fileName: input.fileName,
      mimeType: input.mimeType,
      disposition: "inline",
    });
    return NextResponse.redirect(url, {
      status: 302,
      headers: {
        "Cache-Control": cacheControl,
        Vary: "Accept",
      },
    });
  }

  const bytes = await storage.read(input.relativePath);
  return new NextResponse(new Uint8Array(bytes), {
    status: 200,
    headers: {
      "Content-Type": input.mimeType || "application/octet-stream",
      "Content-Disposition": `inline; filename="${encodeURIComponent(input.fileName)}"`,
      "Cache-Control": cacheControl,
      Vary: "Accept",
    },
  });
}
