import type { LicenseCompetence, LicenseGrade } from "@prisma/client";

import {
  LICENSE_MATRIX_COMPETENCES,
  type LicenseMatrixCompetence,
} from "@/lib/constants/recruitment";

export type LicenseEntry = {
  competence: LicenseMatrixCompetence;
  grade: LicenseGrade | null;
};

export function emptyLicenseMatrix(): LicenseEntry[] {
  return LICENSE_MATRIX_COMPETENCES.map((competence) => ({
    competence,
    grade: null,
  }));
}

export function normalizeLicenseMatrix(
  entries: Array<{ competence: LicenseCompetence; grade: LicenseGrade | null }>,
): LicenseEntry[] {
  return LICENSE_MATRIX_COMPETENCES.map((competence) => {
    const row = entries.find((entry) => entry.competence === competence);
    return { competence, grade: row?.grade ?? null };
  });
}

export function licenseMatrixFromLegacy(
  competence: LicenseCompetence | null | undefined,
  grade: LicenseGrade | null | undefined,
): LicenseEntry[] {
  if (!grade) {
    return emptyLicenseMatrix();
  }
  if (competence === "BOTH") {
    return LICENSE_MATRIX_COMPETENCES.map((c) => ({ competence: c, grade }));
  }
  if (competence === "DESIGN" || competence === "SUPERVISION") {
    return LICENSE_MATRIX_COMPETENCES.map((c) => ({
      competence: c,
      grade: c === competence ? grade : null,
    }));
  }
  return emptyLicenseMatrix();
}

/** Sync deprecated scalar columns from per-competence rows. */
export function deriveLegacyLicenseScalars(
  entries: LicenseEntry[],
): {
  licenseCompetence: LicenseCompetence | null;
  licenseGrade: LicenseGrade | null;
} {
  const active = entries.filter((entry) => entry.grade != null);
  if (active.length === 0) {
    return { licenseCompetence: null, licenseGrade: null };
  }
  if (active.length === 1) {
    return {
      licenseCompetence: active[0]!.competence,
      licenseGrade: active[0]!.grade,
    };
  }
  const grades = new Set(active.map((entry) => entry.grade));
  return {
    licenseCompetence: "BOTH",
    licenseGrade: grades.size === 1 ? active[0]!.grade : null,
  };
}
