import {
  organizationsErrorResponse,
  requireOrganizationsActor,
} from "@/lib/api/organizations";
import { privateFileDownloadResponse } from "@/lib/providers/storage/download";
import { getProjectFileForDownload } from "@/lib/services/crm-admin/projects/files";

type Ctx = { params: Promise<{ fileId: string }> };

export async function GET(request: Request, ctx: Ctx) {
  const gate = await requireOrganizationsActor();
  if (!gate.ok) return gate.response;
  try {
    const { fileId } = await ctx.params;
    const file = await getProjectFileForDownload(gate.actor, fileId);
    const disposition =
      new URL(request.url).searchParams.get("disposition") === "inline"
        ? "inline"
        : "attachment";
    return privateFileDownloadResponse(file, { disposition });
  } catch (error) {
    return organizationsErrorResponse(error);
  }
}
