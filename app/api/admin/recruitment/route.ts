import { NextResponse } from "next/server";

import {
  recruitmentErrorResponse,
  requireRecruitmentActor,
} from "@/lib/api/recruitment";
import { listSubmissions } from "@/lib/services/recruitment/queries";

export async function GET(request: Request) {
  const authResult = await requireRecruitmentActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { searchParams } = new URL(request.url);
    const filters = Object.fromEntries(searchParams.entries());
    const result = await listSubmissions(authResult.actor, filters);
    return NextResponse.json(result);
  } catch (error) {
    return recruitmentErrorResponse(error);
  }
}
