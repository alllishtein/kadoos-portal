import { NextResponse } from "next/server";

import { licenseErrorResponse, requireLicenseActor } from "@/lib/api/license";
import { getLicenseAdminStatus } from "@/lib/services/licensing/queries";

export async function GET() {
  const gate = await requireLicenseActor();
  if (!gate.ok) return gate.response;

  try {
    const status = await getLicenseAdminStatus(gate.actor);
    return NextResponse.json(status);
  } catch (error) {
    return licenseErrorResponse(error);
  }
}
