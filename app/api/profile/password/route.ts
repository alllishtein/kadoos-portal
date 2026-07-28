import { NextResponse } from "next/server";

import { profileErrorResponse } from "@/lib/api/profile";
import { requireAuth } from "@/lib/auth/session";
import { changeOwnPassword } from "@/lib/services/user-admin/password";

export async function POST(request: Request) {
  try {
    const actor = await requireAuth();
    const body = await request.json();
    const profile = await changeOwnPassword(actor, body);
    return NextResponse.json({ profile });
  } catch (error) {
    return profileErrorResponse(error);
  }
}
