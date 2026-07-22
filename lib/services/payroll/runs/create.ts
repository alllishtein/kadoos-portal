import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { payrollRunCreateSchema } from "@/lib/validations/payroll";
import { PayrollServiceError } from "../errors";
import { assertGeneratePayroll } from "../permissions";
import { nextRunNumber, payrollRunDetailInclude } from "./repository";

export async function createPayrollRun(actor: Actor, raw: unknown) {
  await assertGeneratePayroll(actor);
  const parsed = payrollRunCreateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid input", "VALIDATION");
  }
  const { periodId, notes } = parsed.data;

  const period = await prisma.payrollPeriod.findUnique({
    where: { id: periodId },
    select: { id: true, status: true },
  });
  if (!period) throw new PayrollServiceError("Period not found", "NOT_FOUND");
  if (period.status !== "OPEN") {
    throw new PayrollServiceError("Period is not OPEN", "CONFLICT");
  }

  try {
    return await prisma.$transaction(async (tx) => {
      const runNumber = await nextRunNumber(tx);
      const run = await tx.payrollRun.create({
        data: {
          runNumber,
          periodId,
          status: "DRAFT",
          notes: notes ?? null,
          createdById: actor.id,
          events: {
            create: {
              type: "CREATED",
              actorId: actor.id,
              meta: { periodId },
            },
          },
        },
        include: payrollRunDetailInclude,
      });
      return run;
    });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    ) {
      throw new PayrollServiceError(
        "A payroll run already exists for this period",
        "CONFLICT",
      );
    }
    throw error;
  }
}
