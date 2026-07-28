import type { SpecialtyCode } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { ActiveSessionUser } from "@/lib/auth/active-user";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import { SPECIALTIES_BY_DISCIPLINE } from "@/lib/constants/recruitment";
import { selfProfileUpdateSchema } from "@/lib/validations/profile";

import { profilePublicSelect, toProfilePublic } from "./dto";
import { ProfileServiceError } from "./errors";

export async function updateSelfProfile(
  actor: ActiveSessionUser,
  raw: unknown,
) {
  const parsed = selfProfileUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ProfileServiceError("Invalid input", "VALIDATION");
  }

  const data = parsed.data;

  if (data.specialties && data.discipline) {
    const allowed = new Set(SPECIALTIES_BY_DISCIPLINE[data.discipline]);
    if (data.specialties.some((code) => !allowed.has(code))) {
      throw new ProfileServiceError("Specialty not in discipline", "VALIDATION");
    }
  }

  return prisma.$transaction(async (tx) => {
    const userPatch: {
      name?: string | null;
      email?: string | null;
    } = {};
    if (data.name !== undefined) userPatch.name = data.name;
    if (data.email !== undefined) userPatch.email = data.email;

    if (Object.keys(userPatch).length > 0) {
      await tx.user.update({
        where: { id: actor.id },
        data: userPatch,
      });
    }

    const staffFields = {
      ...(data.bio !== undefined ? { bio: data.bio } : {}),
      ...(data.cityArea !== undefined ? { cityArea: data.cityArea } : {}),
      ...(data.tehranDistrict !== undefined
        ? { tehranDistrict: data.tehranDistrict }
        : {}),
      ...(data.titleFa !== undefined ? { titleFa: data.titleFa } : {}),
      ...(data.discipline !== undefined ? { discipline: data.discipline } : {}),
      ...(data.yearsExperience !== undefined
        ? { yearsExperience: data.yearsExperience }
        : {}),
      ...(data.licenseCompetence !== undefined
        ? { licenseCompetence: data.licenseCompetence }
        : {}),
      ...(data.licenseGrade !== undefined
        ? { licenseGrade: data.licenseGrade }
        : {}),
      ...(data.portfolioUrl !== undefined
        ? { portfolioUrl: data.portfolioUrl }
        : {}),
      ...(data.workSummary !== undefined
        ? { workSummary: data.workSummary }
        : {}),
      ...(data.specialties !== undefined
        ? { specialties: data.specialties as SpecialtyCode[] }
        : {}),
    };

    if (Object.keys(staffFields).length > 0) {
      await tx.userStaffProfile.upsert({
        where: { userId: actor.id },
        create: {
          userId: actor.id,
          ...staffFields,
          specialties: (staffFields.specialties as SpecialtyCode[] | undefined) ?? [],
        },
        update: staffFields,
      });
    }

    if (data.softwareSkills !== undefined) {
      await tx.userProfileSoftwareSkill.deleteMany({
        where: { userId: actor.id },
      });
      if (data.softwareSkills.length > 0) {
        await tx.userProfileSoftwareSkill.createMany({
          data: data.softwareSkills.map((row) => ({
            userId: actor.id,
            tool: row.tool,
            proficiency: row.proficiency,
          })),
        });
      }
    }

    const user = await tx.user.findUnique({
      where: { id: actor.id },
      select: profilePublicSelect,
    });
    if (!user) {
      throw new ProfileServiceError("User not found", "NOT_FOUND");
    }

    await appendGapAuditEvent(tx, {
      module: "USER_ADMIN",
      eventType: "PROFILE_UPDATED",
      entityType: "User",
      entityId: user.id,
      actorId: actor.id,
      metadata: { fields: Object.keys(data), selfService: true },
    });

    return toProfilePublic(user);
  });
}
