import { profileErrorResponse } from "@/lib/api/profile";
import { requireAuth } from "@/lib/auth/session";
import { privateFileDownloadResponse } from "@/lib/providers/storage/download";
import { getDownloadableProfileFile } from "@/lib/services/profile";

type Ctx = { params: Promise<{ fileId: string }> };

export async function GET(_request: Request, context: Ctx) {
  try {
    const actor = await requireAuth();
    const { fileId } = await context.params;
    const file = await getDownloadableProfileFile(actor, fileId);
    return privateFileDownloadResponse(file);
  } catch (error) {
    return profileErrorResponse(error);
  }
}
