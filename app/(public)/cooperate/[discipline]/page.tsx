import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import {
  CooperationWizard,
  type WizardDraft,
} from "@/components/recruitment/cooperation-wizard";
import { requireAuth } from "@/lib/auth/session";
import {
  licenseMatrixFromLegacy,
  normalizeLicenseMatrix,
} from "@/lib/recruitment/license-entries";
import { getOrCreateDraft } from "@/lib/services/recruitment/drafts";
import {
  DISCIPLINE_FROM_SLUG,
  disciplineSlugSchema,
} from "@/lib/validations/recruitment";

type PageProps = {
  params: Promise<{ discipline: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { discipline } = await params;
  return { title: `فرم همکاری — ${discipline}` };
}

export default async function CooperateDisciplinePage({ params }: PageProps) {
  const { discipline: raw } = await params;
  const slugResult = disciplineSlugSchema.safeParse(raw);
  if (!slugResult.success) {
    notFound();
  }

  let user;
  try {
    user = await requireAuth();
  } catch {
    redirect(
      `/login?callbackUrl=${encodeURIComponent(`/cooperate/${slugResult.data}`)}`,
    );
  }

  const discipline = DISCIPLINE_FROM_SLUG[slugResult.data];
  const draft = await getOrCreateDraft(
    {
      id: user.id,
      role: user.role,
      name: user.name,
      mobile: user.mobile,
    },
    discipline,
  );

  const initial: WizardDraft = {
    id: draft.id,
    discipline: draft.discipline,
    fullName: draft.fullName,
    mobile: draft.mobile,
    email: draft.email,
    cityArea: draft.cityArea,
    tehranDistrict: draft.tehranDistrict,
    officeDistance: draft.officeDistance,
    yearsExperience: draft.yearsExperience,
    licenseEntries:
      draft.licenses.length > 0
        ? normalizeLicenseMatrix(draft.licenses)
        : licenseMatrixFromLegacy(
            draft.licenseCompetence,
            draft.licenseGrade,
          ),
    proposedRateToman: draft.proposedRateToman,
    portfolioUrl: draft.portfolioUrl,
    notes: draft.notes,
    cooperationTypes: draft.cooperationTypes.map((r) => r.type),
    specialties: draft.specialties.map((r) => r.specialty),
    softwareSkills: draft.softwareSkills.map((r) => ({
      software: r.software,
      proficiency: r.proficiency,
    })),
    files: draft.files.map((f) => ({
      id: f.id,
      type: f.type,
      fileName: f.fileName,
      sizeBytes: f.sizeBytes,
    })),
  };

  return (
    <div className="px-4 py-6 sm:px-6">
      <CooperationWizard initialDraft={initial} />
    </div>
  );
}
