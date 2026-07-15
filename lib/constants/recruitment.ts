import {
  CooperationType,
  Discipline,
  LicenseCompetence,
  LicenseGrade,
  OfficeDistance,
  Proficiency,
  SoftwareTool,
  SpecialtyCode,
} from "@prisma/client";
import { z } from "zod";

export const disciplineSchema = z.nativeEnum(Discipline);
export const officeDistanceSchema = z.nativeEnum(OfficeDistance);
export const cooperationTypeSchema = z.nativeEnum(CooperationType);
export const licenseCompetenceSchema = z.nativeEnum(LicenseCompetence);
export const licenseGradeSchema = z.nativeEnum(LicenseGrade);
export const specialtyCodeSchema = z.nativeEnum(SpecialtyCode);
export const softwareToolSchema = z.nativeEnum(SoftwareTool);
export const proficiencySchema = z.nativeEnum(Proficiency);

export const DISCIPLINE_LABELS_FA: Record<Discipline, string> = {
  ARCHITECTURE: "معماری",
  STRUCTURE: "سازه",
  MECHANICAL: "مکانیک",
  ELECTRICAL: "برق",
};

export const OFFICE_DISTANCE_LABELS_FA: Record<OfficeDistance, string> = {
  UNDER_30: "کمتر از ۳۰ دقیقه",
  MIN_30_60: "۳۰ تا ۶۰ دقیقه",
  OVER_60: "بیش از ۶۰ دقیقه",
};

export const COOPERATION_TYPE_LABELS_FA: Record<CooperationType, string> = {
  FULL_TIME: "تمام‌وقت",
  PART_TIME: "پاره‌وقت",
  PROJECT_BASED: "پروژه‌ای",
  ONSITE: "حضوری",
  REMOTE: "دورکاری",
};

export const LICENSE_COMPETENCE_LABELS_FA: Record<LicenseCompetence, string> = {
  DESIGN: "طراحی",
  SUPERVISION: "نظارت",
  BOTH: "هر دو",
};

export const LICENSE_GRADE_LABELS_FA: Record<LicenseGrade, string> = {
  SENIOR: "ارشد",
  GRADE_1: "پایه ۱",
  GRADE_2: "پایه ۲",
  GRADE_3: "پایه ۳",
  NONE_ORG_MEMBER: "بدون پروانه / عضو سازمان",
};

export const SPECIALTY_LABELS_FA: Record<SpecialtyCode, string> = {
  ARCH_PHASE_1: "طراح معماری فاز یک",
  ARCH_PHASE_2: "طراح معماری فاز دو",
  ARCH_FACADE: "طراح نما",
  ARCH_INTERIOR: "طراح داخلی",
  ARCH_3D_RENDER: "مدل‌سازی سه‌بعدی و رندرینگ",
  STR_PHASE2_CALC: "طراحی کلی اولیه و محاسبات فاز ۲ سازه (بتنی و فولادی)",
  STR_ASBUILT: "تهیه نقشه‌های ازبیلت سازه",
  STR_SEISMIC_RETROFIT: "طراحی و محاسبات بهسازی لرزه‌ای و مقاوم‌سازی",
  STR_RETAINING_SHOP: "طراحی سازه نگهبان و شاپ‌دراوینگ",
  MECH_PHASE2: "طراحی کلی اولیه و فاز ۲ تاسیسات مکانیکی",
  MECH_WATER_FIRE: "طراحی آبرسانی، فاضلاب و اطفای حریق",
  MECH_ASBUILT: "نقشه‌های ازبیلت تاسیسات مکانیکی و موتورخانه",
  MECH_GAS: "طراحی سیستم‌های گازرسانی",
  ELEC_PHASE2: "طراحی کلی اولیه و فاز ۲ تاسیسات الکتریکی",
  ELEC_BMS_CCTV: "طراحی BMS، شبکه و دوربین مداربسته",
  ELEC_ASBUILT: "نقشه‌های ازبیلت تاسیسات الکتریکی و تابلوها",
  ELEC_EARTHING: "طراحی سیستم هم‌بندی و ارتینگ",
};

export const SPECIALTIES_BY_DISCIPLINE: Record<Discipline, SpecialtyCode[]> = {
  ARCHITECTURE: [
    SpecialtyCode.ARCH_PHASE_1,
    SpecialtyCode.ARCH_PHASE_2,
    SpecialtyCode.ARCH_FACADE,
    SpecialtyCode.ARCH_INTERIOR,
    SpecialtyCode.ARCH_3D_RENDER,
  ],
  STRUCTURE: [
    SpecialtyCode.STR_PHASE2_CALC,
    SpecialtyCode.STR_ASBUILT,
    SpecialtyCode.STR_SEISMIC_RETROFIT,
    SpecialtyCode.STR_RETAINING_SHOP,
  ],
  MECHANICAL: [
    SpecialtyCode.MECH_PHASE2,
    SpecialtyCode.MECH_WATER_FIRE,
    SpecialtyCode.MECH_ASBUILT,
    SpecialtyCode.MECH_GAS,
  ],
  ELECTRICAL: [
    SpecialtyCode.ELEC_PHASE2,
    SpecialtyCode.ELEC_BMS_CCTV,
    SpecialtyCode.ELEC_ASBUILT,
    SpecialtyCode.ELEC_EARTHING,
  ],
};

export const SOFTWARE_LABELS: Record<SoftwareTool, string> = {
  MAX_3DS: "3ds Max",
  REVIT: "Revit",
  SKETCHUP: "SketchUp",
  RHINO: "Rhino",
  LUMION: "Lumion",
  VRAY: "V-Ray",
  CORONA: "Corona",
};

export const PROFICIENCY_LABELS_FA: Record<Proficiency, string> = {
  WEAK: "ضعیف",
  AVERAGE: "متوسط",
  GOOD: "خوب",
  PROFESSIONAL: "حرفه‌ای",
};

/** Tehran municipal districts (منطقه) for structured filter dropdowns */
export const TEHRAN_DISTRICTS = [
  { code: "1", labelFa: "منطقه ۱" },
  { code: "2", labelFa: "منطقه ۲" },
  { code: "3", labelFa: "منطقه ۳" },
  { code: "4", labelFa: "منطقه ۴" },
  { code: "5", labelFa: "منطقه ۵" },
  { code: "6", labelFa: "منطقه ۶" },
  { code: "7", labelFa: "منطقه ۷" },
  { code: "8", labelFa: "منطقه ۸" },
  { code: "9", labelFa: "منطقه ۹" },
  { code: "10", labelFa: "منطقه ۱۰" },
  { code: "11", labelFa: "منطقه ۱۱" },
  { code: "12", labelFa: "منطقه ۱۲" },
  { code: "13", labelFa: "منطقه ۱۳" },
  { code: "14", labelFa: "منطقه ۱۴" },
  { code: "15", labelFa: "منطقه ۱۵" },
  { code: "16", labelFa: "منطقه ۱۶" },
  { code: "17", labelFa: "منطقه ۱۷" },
  { code: "18", labelFa: "منطقه ۱۸" },
  { code: "19", labelFa: "منطقه ۱۹" },
  { code: "20", labelFa: "منطقه ۲۰" },
  { code: "21", labelFa: "منطقه ۲۱" },
  { code: "22", labelFa: "منطقه ۲۲" },
] as const;

export const tehranDistrictCodeSchema = z.enum([
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
  "18",
  "19",
  "20",
  "21",
  "22",
]);
