import {
  recruitmentErrorResponse,
  requireRecruitmentActor,
} from "@/lib/api/recruitment";
import { privateFileDownloadResponse } from "@/lib/providers/storage/download";
import { getDownloadableFile } from "@/lib/services/recruitment/files";

type Ctx = { params: Promise<{ fileId: string }> };

export async function GET(_request: Request, context: Ctx) {
  const authResult = await requireRecruitmentActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { fileId } = await context.params;
    const file = await getDownloadableFile(authResult.actor, fileId);
    return privateFileDownloadResponse(file);
  } catch (error) {
    return recruitmentErrorResponse(error);
  }
}
