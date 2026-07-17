import { payrollErrorResponse, requirePayrollActor } from "@/lib/api/payroll";
import { exportAdvanceRegisterCsv } from "@/lib/services/payroll/reports/export";

export async function GET(request: Request) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const filters = Object.fromEntries(
      new URL(request.url).searchParams.entries(),
    );
    const file = await exportAdvanceRegisterCsv(gate.actor, filters);
    return new Response(file.stream, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${file.fileName}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return payrollErrorResponse(error);
  }
}
