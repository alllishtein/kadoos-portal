import { NextResponse } from "next/server";

import { profileErrorResponse } from "@/lib/api/profile";
import { requireAuth } from "@/lib/auth/session";
import { privateFileDownloadResponse } from "@/lib/providers/storage/download";
import { getDownloadableAvatar } from "@/lib/services/profile/get-downloadable-avatar";

type Ctx = { params: Promise<{ userId: string }> };

export async function GET(_request: Request, context: Ctx) {
  try {
    await requireAuth();
    const { userId } = await context.params;
    const file = await getDownloadableAvatar(userId);
    return privateFileDownloadResponse(file, {
      disposition: "inline",
      cacheControl: "private, max-age=300",
    });
  } catch (error) {
    return profileErrorResponse(error);
  }
}
