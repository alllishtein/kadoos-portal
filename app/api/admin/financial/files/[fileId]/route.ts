import { financeErrorResponse, requireFinanceActor } from "@/lib/api/financial";
import { privateFileDownloadResponse } from "@/lib/providers/storage/download";
import { getDownloadableFinanceFile } from "@/lib/services/financial/files";

type Ctx = { params: Promise<{ fileId: string }> };

export async function GET(_request: Request, context: Ctx) {
  const authResult = await requireFinanceActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { fileId } = await context.params;
    const file = await getDownloadableFinanceFile(authResult.actor, fileId);
    return privateFileDownloadResponse(file);
  } catch (error) {
    return financeErrorResponse(error);
  }
}
