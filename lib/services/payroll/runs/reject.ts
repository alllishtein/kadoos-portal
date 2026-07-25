import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { payrollRunRejectSchema } from "@/lib/validations/payroll";
import { PayrollServiceError } from "../errors";
import { assertRejectPayroll } from "../permissions";
import { payrollRunDetailInclude } from "./repository";
import { appendPayrollRunEvent } from "./events";
import {
  assertPayrollRunTransition,
  canReject,
} from "./transitions";

/** IN_REVIEW → GENERATED. FINANCE_MANAGER + SUPER_ADMIN. Reason required. */
export async function rejectPayrollRun(
  actor: Actor,
  runId: string,
  raw: unknown,
) {
  await assertRejectPayroll(actor);

  const parsed = payrollRunRejectSchema.safeParse(raw);
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid input", "VALIDATION");
  }
  const reason = parsed.data.reason;

  await prisma.$transaction(async (tx) => {
    const run = await tx.payrollRun.findUnique({
      where: { id: runId },
      select: { id: true, status: true },
    });
    if (!run) throw new PayrollServiceError("Not found", "NOT_FOUND");

    if (!canReject(actor.role, run.status)) {
      throw new PayrollServiceError("Forbidden for this status", "FORBIDDEN");
    }
    assertPayrollRunTransition(run.status, "GENERATED");

    const now = new Date();
    const locked = await tx.payrollRun.updateMany({
      where: { id: runId, status: "IN_REVIEW" },
      data: {
        status: "GENERATED",
        rejectionReason: reason,
        updatedAt: now,
      },
    });
    if (locked.count !== 1) {
      throw new PayrollServiceError(
        "Run is not IN_REVIEW or concurrent update",
        "CONFLICT",
      );
    }

    await appendPayrollRunEvent(tx, {
        runId,
        actorId: actor.id,
        type: "REJECTED",
        meta: {
          from: "IN_REVIEW",
          to: "GENERATED",
          reason,
        },
      });
  });

  const row = await prisma.payrollRun.findUnique({
    where: { id: runId },
    include: payrollRunDetailInclude,
  });
  if (!row) throw new PayrollServiceError("Not found", "NOT_FOUND");
  return row;
}
