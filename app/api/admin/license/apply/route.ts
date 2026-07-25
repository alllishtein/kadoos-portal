import { NextResponse } from "next/server";

import { assertLicenseApplyRateLimit } from "@/lib/api/license-rate-limit";
import { licenseErrorResponse, requireLicenseActor } from "@/lib/api/license";
import { applyLicenseWithAudit } from "@/lib/services/licensing/admin";
import { applyLicenseSchema } from "@/lib/validations/licensing";

export async function POST(request: Request) {
  const gate = await requireLicenseActor();
  if (!gate.ok) return gate.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "VALIDATION", message: "درخواست نامعتبر است." },
      { status: 400 },
    );
  }

  const parsed = applyLicenseSchema.safeParse(body);
  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "اطلاعات نامعتبر است.";
    return NextResponse.json(
      { error: "VALIDATION", message },
      { status: 400 },
    );
  }

  try {
    await assertLicenseApplyRateLimit(gate.actor.id);
    const record = await applyLicenseWithAudit(
      gate.actor,
      parsed.data.licenseKey,
    );
    return NextResponse.json({
      ok: true,
      record: {
        id: record.id,
        customerLabel: record.customerLabel,
        modules: record.modules,
        tier: record.tier,
        expiresAt: record.expiresAt?.toISOString() ?? null,
        keyId: record.keyId,
      },
    });
  } catch (error) {
    return licenseErrorResponse(error);
  }
}
