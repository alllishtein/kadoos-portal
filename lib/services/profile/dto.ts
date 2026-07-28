export function avatarPublicPath(userId: string): string {
  return `/api/profile/avatar/${userId}`;
}

export type ProfileFilePublic = {
  id: string;
  kind: "RESUME" | "CERTIFICATE";
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
  downloadUrl: string;
};

export type ProfileSoftwareSkillPublic = {
  tool: string;
  proficiency: string;
};

export type ProfilePublic = {
  id: string;
  mobile: string;
  name: string | null;
  email: string | null;
  hasAvatar: boolean;
  avatarUrl: string | null;
  passwordLoginEnabled: boolean;
  hasPassword: boolean;
  bio: string | null;
  cityArea: string | null;
  tehranDistrict: string | null;
  titleFa: string | null;
  discipline: string | null;
  yearsExperience: number | null;
  licenseCompetence: string | null;
  licenseGrade: string | null;
  portfolioUrl: string | null;
  workSummary: string | null;
  specialties: string[];
  softwareSkills: ProfileSoftwareSkillPublic[];
  files: ProfileFilePublic[];
};

export const profilePublicSelect = {
  id: true,
  mobile: true,
  name: true,
  email: true,
  avatarStorageKey: true,
  passwordLoginEnabled: true,
  passwordHash: true,
  staffProfile: true,
  profileSoftwareSkills: {
    select: { tool: true, proficiency: true },
    orderBy: { tool: "asc" as const },
  },
  profileFiles: {
    select: {
      id: true,
      kind: true,
      fileName: true,
      mimeType: true,
      sizeBytes: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" as const },
  },
} as const;

type ProfileRow = {
  id: string;
  mobile: string;
  name: string | null;
  email: string | null;
  avatarStorageKey: string | null;
  passwordLoginEnabled: boolean;
  passwordHash: string | null;
  staffProfile: {
    bio: string | null;
    cityArea: string | null;
    tehranDistrict: string | null;
    titleFa: string | null;
    discipline: string | null;
    yearsExperience: number | null;
    licenseCompetence: string | null;
    licenseGrade: string | null;
    portfolioUrl: string | null;
    workSummary: string | null;
    specialties: string[];
  } | null;
  profileSoftwareSkills: Array<{ tool: string; proficiency: string }>;
  profileFiles: Array<{
    id: string;
    kind: "RESUME" | "CERTIFICATE";
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    createdAt: Date;
  }>;
};

export function toProfilePublic(user: ProfileRow): ProfilePublic {
  const hasAvatar = Boolean(user.avatarStorageKey);
  const staff = user.staffProfile;
  return {
    id: user.id,
    mobile: user.mobile,
    name: user.name,
    email: user.email,
    hasAvatar,
    avatarUrl: hasAvatar ? avatarPublicPath(user.id) : null,
    passwordLoginEnabled: user.passwordLoginEnabled,
    hasPassword: Boolean(user.passwordHash),
    bio: staff?.bio ?? null,
    cityArea: staff?.cityArea ?? null,
    tehranDistrict: staff?.tehranDistrict ?? null,
    titleFa: staff?.titleFa ?? null,
    discipline: staff?.discipline ?? null,
    yearsExperience: staff?.yearsExperience ?? null,
    licenseCompetence: staff?.licenseCompetence ?? null,
    licenseGrade: staff?.licenseGrade ?? null,
    portfolioUrl: staff?.portfolioUrl ?? null,
    workSummary: staff?.workSummary ?? null,
    specialties: staff?.specialties ?? [],
    softwareSkills: user.profileSoftwareSkills.map((row) => ({
      tool: row.tool,
      proficiency: row.proficiency,
    })),
    files: user.profileFiles.map((file) => ({
      id: file.id,
      kind: file.kind,
      fileName: file.fileName,
      mimeType: file.mimeType,
      sizeBytes: file.sizeBytes,
      createdAt: file.createdAt.toISOString(),
      downloadUrl: `/api/profile/files/${file.id}`,
    })),
  };
}
