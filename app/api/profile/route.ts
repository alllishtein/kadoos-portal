import { NextResponse } from "next/server";

import { profileErrorResponse } from "@/lib/api/profile";
import { requireAuth } from "@/lib/auth/session";
import { getSelfProfile, updateSelfProfile } from "@/lib/services/profile";

export async function GET() {
  try {
    const actor = await requireAuth();
    const profile = await getSelfProfile(actor);
    return NextResponse.json({ profile });
  } catch (error) {
    return profileErrorResponse(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const actor = await requireAuth();
    const body = await request.json();
    const profile = await updateSelfProfile(actor, body);
    return NextResponse.json({ profile });
  } catch (error) {
    return profileErrorResponse(error);
  }
}
