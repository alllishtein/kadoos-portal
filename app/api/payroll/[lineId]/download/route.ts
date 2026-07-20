import { payrollErrorResponse, requirePayrollActor } from "@/lib/api/payroll";
import { privateFileDownloadResponse } from "@/lib/providers/storage/download";
import { downloadMyPayslip } from "@/lib/services/payroll/pdf/download";

type Ctx = { params: Promise<{ lineId: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;

  try {
    const { lineId } = await ctx.params;
    const file = await downloadMyPayslip(gate.actor, lineId);

    return privateFileDownloadResponse(file, {
      extraHeaders: { "X-Payslip-Cached": file.cached ? "1" : "0" },
    });
  } catch (error) {
    return payrollErrorResponse(error);
  }
}
