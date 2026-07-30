"use client";

import type { LicenseGrade } from "@prisma/client";

import { LicenseCheckboxGroup } from "@/components/recruitment/license-checkbox-group";
import {
  LICENSE_COMPETENCE_LABELS_FA,
  LICENSE_GRADE_FORM_OPTIONS,
  LICENSE_GRADE_LABELS_FA,
  LICENSE_MATRIX_COMPETENCES,
} from "@/lib/constants/recruitment";
import type { LicenseEntry } from "@/lib/recruitment/license-entries";
import { emptyLicenseMatrix } from "@/lib/recruitment/license-entries";

type LicenseCompetenceMatrixProps = {
  entries: LicenseEntry[];
  onChange: (entries: LicenseEntry[]) => void;
};

export function LicenseCompetenceMatrix({
  entries,
  onChange,
}: LicenseCompetenceMatrixProps) {
  const matrix =
    entries.length === LICENSE_MATRIX_COMPETENCES.length
      ? entries
      : emptyLicenseMatrix();

  function setGrade(competence: LicenseEntry["competence"], grade: LicenseGrade | null) {
    onChange(
      matrix.map((row) =>
        row.competence === competence ? { ...row, grade } : row,
      ),
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm font-medium text-ink">صلاحیت و پایه پروانه</p>
      {matrix.map((row) => (
        <LicenseCheckboxGroup
          key={row.competence}
          legend={LICENSE_COMPETENCE_LABELS_FA[row.competence]}
          options={LICENSE_GRADE_FORM_OPTIONS.map((value) => ({
            value,
            label: LICENSE_GRADE_LABELS_FA[value],
          }))}
          selected={row.grade}
          onChange={(grade) => setGrade(row.competence, grade)}
        />
      ))}
    </div>
  );
}
