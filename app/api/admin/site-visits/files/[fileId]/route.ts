import {
  operationsErrorResponse,
  requireOperationsActor,
} from "@/lib/api/operations";
import { privateFileDownloadResponse } from "@/lib/providers/storage/download";
import { getSiteVisitFileForDownload } from "@/lib/services/operations/site-visits/files";

type Ctx = { params: Promise<{ fileId: string }> };

export async function GET(request: Request, context: Ctx) {
  const authResult = await requireOperationsActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { fileId } = await context.params;
    const file = await getSiteVisitFileForDownload(authResult.actor, fileId);
    const disposition =
      new URL(request.url).searchParams.get("disposition") === "inline"
        ? "inline"
        : "attachment";
    return privateFileDownloadResponse(file, { disposition });
  } catch (error) {
    return operationsErrorResponse(error);
  }
}
