import type { Prisma } from "@prisma/client";

import type { DbClient } from "@/lib/services/recruitment/repository";

/** Append a light audit event after an authorized employee detail read. */
export function recordPayslipViewed(
  db: DbClient,
  input: {
    lineId: string;
    actorId: string;
    source?: "API" | "PAGE" | "ACTION";
  },
) {
  const meta: Prisma.InputJsonValue | undefined = input.source
    ? { source: input.source }
    : undefined;

  return db.payrollAccessEvent.create({
    data: {
      lineId: input.lineId,
      actorId: input.actorId,
      type: "PAYSLIP_VIEWED",
      ...(meta ? { meta } : {}),
    },
  });
}

/** Append audit after an authorized payslip PDF download. */
export function recordPayslipDownloaded(
  db: DbClient,
  input: {
    lineId: string;
    actorId: string;
    source?: "API" | "PAGE" | "ACTION";
    meta?: Prisma.InputJsonValue;
  },
) {
  const meta: Prisma.InputJsonValue = {
    ...(input.source ? { source: input.source } : {}),
    ...(input.meta && typeof input.meta === "object" && !Array.isArray(input.meta)
      ? (input.meta as Record<string, Prisma.InputJsonValue>)
      : {}),
  };

  return db.payrollAccessEvent.create({
    data: {
      lineId: input.lineId,
      actorId: input.actorId,
      type: "PAYSLIP_DOWNLOADED",
      meta: Object.keys(meta).length > 0 ? meta : undefined,
    },
  });
}
