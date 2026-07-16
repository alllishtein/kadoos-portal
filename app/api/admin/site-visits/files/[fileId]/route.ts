import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";

import { NextResponse } from "next/server";

import {
  operationsErrorResponse,
  requireOperationsActor,
} from "@/lib/api/operations";
import { getSiteVisitFileForDownload } from "@/lib/services/operations/site-visits/files";

type Ctx = { params: Promise<{ fileId: string }> };

export async function GET(_request: Request, context: Ctx) {
  const authResult = await requireOperationsActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { fileId } = await context.params;
    const file = await getSiteVisitFileForDownload(authResult.actor, fileId);
    const info = await stat(file.absolutePath);
    const nodeStream = createReadStream(file.absolutePath);
    const webStream = Readable.toWeb(nodeStream) as unknown as ReadableStream;

    return new NextResponse(webStream, {
      headers: {
        "Content-Type": file.mimeType,
        "Content-Length": String(info.size),
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.fileName)}`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return operationsErrorResponse(error);
  }
}
