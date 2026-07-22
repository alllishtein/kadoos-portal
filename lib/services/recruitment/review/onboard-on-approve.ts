import type { Prisma, Role, User } from "@prisma/client";

import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { assertIranMobile, normalizeMobile } from "@/lib/utils/mobile";
import { appendRecruitmentEvent } from "./events";

type SubmissionForOnboard = {
  id: string;
  userId: string | null;
  mobile: string;
  fullName: string;
  email: string | null;
};

export type OnboardOnApproveResult =
  | { ok: true; userId: string; fromRole: Role; toRole: Role }
  | { ok: false; reason: "INACTIVE" | "INVALID_MOBILE" };

function sanitizeEmail(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  if (!trimmed.includes("@") || trimmed.length > 200) return null;
  return trimmed;
}

/**
 * After APPROVED: sync profile from the form and set role to
 * COLLABORATING_ENGINEER (مهندس همکار). Never demotes existing staff.
 */
export async function onboardApplicantOnApprove(
  tx: Prisma.TransactionClient,
  actor: Actor,
  submission: SubmissionForOnboard,
): Promise<OnboardOnApproveResult> {
  let user: User | null = null;

  if (submission.userId) {
    user = await tx.user.findUnique({ where: { id: submission.userId } });
  }

  if (!user) {
    let mobile: string;
    try {
      mobile = assertIranMobile(submission.mobile);
    } catch {
      await appendRecruitmentEvent(tx, {
        submissionId: submission.id,
        actorId: actor.id,
        type: "PROMOTED_TO_USER",
        meta: { skipped: true, reason: "INVALID_MOBILE" },
      });
      return { ok: false, reason: "INVALID_MOBILE" };
    }

    user = await tx.user.findUnique({ where: { mobile } });
    if (!user) {
      user = await tx.user.create({
        data: {
          mobile,
          name: submission.fullName.trim() || null,
          email: sanitizeEmail(submission.email),
          role: "COLLABORATING_ENGINEER",
          accountKind: "ENGINEER",
          isActive: true,
        },
      });
    }
  }

  if (!user.isActive) {
    await appendRecruitmentEvent(tx, {
      submissionId: submission.id,
      actorId: actor.id,
      type: "PROMOTED_TO_USER",
      meta: { skipped: true, reason: "INACTIVE", userId: user.id },
    });
    return { ok: false, reason: "INACTIVE" };
  }

  const fromRole = user.role;
  // Portal applicants → collaborating engineer; staff keep their role.
  const toRole: Role =
    fromRole === "EXTERNAL_USER" || fromRole === "COLLABORATING_ENGINEER"
      ? "COLLABORATING_ENGINEER"
      : fromRole;

  const nextName = submission.fullName.trim() || user.name;
  const formEmail = sanitizeEmail(submission.email);
  const nextEmail = formEmail ?? user.email;

  await tx.user.update({
    where: { id: user.id },
    data: {
      name: nextName,
      email: nextEmail,
      accountKind: "ENGINEER",
      role: toRole,
    },
  });

  await tx.cooperationSubmission.update({
    where: { id: submission.id },
    data: {
      promotedUserId: user.id,
      ...(submission.userId ? {} : { userId: user.id }),
    },
  });

  await appendRecruitmentEvent(tx, {
    submissionId: submission.id,
    actorId: actor.id,
    type: "PROMOTED_TO_USER",
    meta: {
      userId: user.id,
      fromRole,
      toRole,
      accountKind: "ENGINEER",
      profileSynced: true,
      mobileNormalized: normalizeMobile(user.mobile),
    },
  });

  await appendGapAuditEvent(tx, {
    module: "USER_ADMIN",
    eventType: "USER_UPDATED",
    entityType: "User",
    entityId: user.id,
    actorId: actor.id,
    metadata: {
      fields: ["name", "email", "accountKind"],
      source: "RECRUITMENT_APPROVE",
      submissionId: submission.id,
    },
  });

  if (fromRole !== toRole) {
    await appendGapAuditEvent(tx, {
      module: "USER_ADMIN",
      eventType: "USER_ROLE_CHANGED",
      entityType: "User",
      entityId: user.id,
      actorId: actor.id,
      metadata: {
        fromRole,
        toRole,
        source: "RECRUITMENT_APPROVE",
        submissionId: submission.id,
      },
    });
  }

  return { ok: true, userId: user.id, fromRole, toRole };
}
