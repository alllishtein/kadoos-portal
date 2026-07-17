import { NextResponse } from "next/server";

import { payrollErrorResponse, requirePayrollActor } from "@/lib/api/payroll";
import { downloadMyPayslip } from "@/lib/services/payroll/pdf/download";

type Ctx = { params: Promise<{ lineId: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;

  try {
    const { lineId } = await ctx.params;
    const file = await downloadMyPayslip(gate.actor, lineId);

    return new NextResponse(new Uint8Array(file.buffer), {
      headers: {
        "Content-Type": file.mimeType,
        "Content-Length": String(file.sizeBytes),
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.fileName)}`,
        "Cache-Control": "private, no-store",
        "X-Payslip-Cached": file.cached ? "1" : "0",
      },
    });
  } catch (error) {
    return payrollErrorResponse(error);
  }
}
