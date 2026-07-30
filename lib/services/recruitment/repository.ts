import type {
  CooperationSubmissionFileType,
  CooperationType,
  Discipline,
  LicenseGrade,
  Prisma,
  Proficiency,
  SoftwareTool,
  SpecialtyCode,
} from "@prisma/client";

import type { DraftPatchInput } from "@/lib/validations/recruitment";
import {
  deriveLegacyLicenseScalars,
  type LicenseEntry,
} from "@/lib/recruitment/license-entries";

export type DbClient = Prisma.TransactionClient | typeof import("@/lib/db/prisma").prisma;

export const submissionDetailInclude = {
  cooperationTypes: true,
  licenses: true,
  specialties: true,
  softwareSkills: true,
  files: { orderBy: { createdAt: "asc" as const } },
  tickets: {
    orderBy: { createdAt: "desc" as const },
    take: 5,
    select: {
      id: true,
      subject: true,
      status: true,
      createdAt: true,
      assignedToId: true,
      departmentId: true,
    },
  },
  user: {
    select: { id: true, name: true, mobile: true, role: true },
  },
  assignedReviewer: {
    select: { id: true, name: true, mobile: true, role: true },
  },
  events: {
    orderBy: [{ createdAt: "asc" as const }, { id: "asc" as const }],
    include: {
      actor: { select: { id: true, name: true, mobile: true, role: true } },
    },
  },
  reviewNotes: {
    orderBy: { createdAt: "asc" as const },
    include: {
      author: { select: { id: true, name: true, mobile: true, role: true } },
    },
  },
  interviews: {
    orderBy: { scheduledAt: "asc" as const },
    include: {
      createdBy: { select: { id: true, name: true, mobile: true, role: true } },
    },
  },
} satisfies Prisma.CooperationSubmissionInclude;

export async function findSubmissionById(db: DbClient, id: string) {
  return db.cooperationSubmission.findUnique({
    where: { id },
    include: submissionDetailInclude,
  });
}

export async function findUserDraft(db: DbClient, userId: string) {
  return db.cooperationSubmission.findFirst({
    where: { userId, status: "DRAFT" },
    include: submissionDetailInclude,
  });
}

export async function createDraft(
  db: DbClient,
  data: {
    discipline: Discipline;
    userId: string;
    fullName: string;
    mobile: string;
  },
) {
  return db.cooperationSubmission.create({
    data: {
      discipline: data.discipline,
      userId: data.userId,
      fullName: data.fullName,
      mobile: data.mobile,
      status: "DRAFT",
    },
    include: submissionDetailInclude,
  });
}

export async function replaceJoinTables(
  db: DbClient,
  submissionId: string,
  patch: {
    cooperationTypes?: CooperationType[];
    licenseEntries?: LicenseEntry[];
    specialties?: SpecialtyCode[];
    softwareSkills?: Array<{ software: SoftwareTool; proficiency: Proficiency }>;
  },
) {
  if (patch.cooperationTypes) {
    await db.cooperationSubmissionType.deleteMany({ where: { submissionId } });
    if (patch.cooperationTypes.length > 0) {
      await db.cooperationSubmissionType.createMany({
        data: patch.cooperationTypes.map((type) => ({ submissionId, type })),
      });
    }
  }
  if (patch.licenseEntries) {
    await db.cooperationSubmissionLicense.deleteMany({ where: { submissionId } });
    const rows = patch.licenseEntries.filter(
      (entry): entry is LicenseEntry & { grade: LicenseGrade } =>
        entry.grade != null,
    );
    if (rows.length > 0) {
      await db.cooperationSubmissionLicense.createMany({
        data: rows.map((entry) => ({
          submissionId,
          competence: entry.competence,
          grade: entry.grade,
        })),
      });
    }
    const legacy = deriveLegacyLicenseScalars(patch.licenseEntries);
    await db.cooperationSubmission.update({
      where: { id: submissionId },
      data: legacy,
    });
  }
  if (patch.specialties) {
    await db.cooperationSubmissionSpecialty.deleteMany({
      where: { submissionId },
    });
    if (patch.specialties.length > 0) {
      await db.cooperationSubmissionSpecialty.createMany({
        data: patch.specialties.map((specialty) => ({
          submissionId,
          specialty,
        })),
      });
    }
  }
  if (patch.softwareSkills) {
    await db.cooperationSoftwareSkill.deleteMany({ where: { submissionId } });
    if (patch.softwareSkills.length > 0) {
      await db.cooperationSoftwareSkill.createMany({
        data: patch.softwareSkills.map((row) => ({
          submissionId,
          software: row.software,
          proficiency: row.proficiency,
        })),
      });
    }
  }
}

export function scalarPatchFromInput(
  patch: DraftPatchInput,
): Prisma.CooperationSubmissionUpdateInput {
  const data: Prisma.CooperationSubmissionUpdateInput = {};
  if (patch.fullName !== undefined) data.fullName = patch.fullName;
  if (patch.mobile !== undefined) data.mobile = patch.mobile;
  if (patch.email !== undefined) {
    data.email = patch.email === "" ? null : patch.email;
  }
  if (patch.cityArea !== undefined) data.cityArea = patch.cityArea;
  if (patch.tehranDistrict !== undefined) {
    data.tehranDistrict = patch.tehranDistrict;
  }
  if (patch.officeDistance !== undefined) {
    data.officeDistance = patch.officeDistance;
  }
  if (patch.yearsExperience !== undefined) {
    data.yearsExperience = patch.yearsExperience;
  }
  if (patch.proposedRateToman !== undefined) {
    data.proposedRateToman = patch.proposedRateToman;
  }
  if (patch.portfolioUrl !== undefined) {
    data.portfolioUrl =
      patch.portfolioUrl === "" || patch.portfolioUrl == null
        ? null
        : patch.portfolioUrl;
  }
  if (patch.notes !== undefined) data.notes = patch.notes;
  return data;
}

export async function updateDraftScalars(
  db: DbClient,
  submissionId: string,
  data: Prisma.CooperationSubmissionUpdateInput,
) {
  return db.cooperationSubmission.update({
    where: { id: submissionId },
    data,
  });
}

export async function countFilesOfType(
  db: DbClient,
  submissionId: string,
  type: CooperationSubmissionFileType,
) {
  return db.cooperationSubmissionFile.count({
    where: { submissionId, type },
  });
}

export async function createFileRecord(
  db: DbClient,
  data: {
    submissionId: string;
    type: CooperationSubmissionFileType;
    path: string;
    fileName: string;
    mimeType?: string | null;
    sizeBytes: number;
  },
) {
  return db.cooperationSubmissionFile.create({ data });
}

export async function findFileById(db: DbClient, fileId: string) {
  return db.cooperationSubmissionFile.findUnique({
    where: { id: fileId },
    include: {
      submission: {
        select: { id: true, userId: true, status: true },
      },
    },
  });
}

export async function deleteFileRecord(db: DbClient, fileId: string) {
  return db.cooperationSubmissionFile.delete({ where: { id: fileId } });
}

export async function findTicketBySubmissionId(
  db: DbClient,
  cooperationSubmissionId: string,
) {
  return db.ticket.findFirst({
    where: { cooperationSubmissionId },
    orderBy: { createdAt: "asc" },
  });
}

export async function markSubmitted(db: DbClient, submissionId: string) {
  return db.cooperationSubmission.update({
    where: { id: submissionId },
    data: {
      status: "SUBMITTED",
      submittedAt: new Date(),
    },
    include: submissionDetailInclude,
  });
}
