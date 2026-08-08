export const COMPANY_NAME_FA = "گروه مهندسین کادوس";
export const COMPANY_NAME_EN = "KADOOS ENGINEERING GROUP";
export const COMPANY_LOGO_PATH = "/brand/kadoos-logo.png";
export const COMPANY_LOGO_ALT = `${COMPANY_NAME_FA} — ${COMPANY_NAME_EN}`;

/** Legacy CMS/copy typo: «گروه مهندسی» → «گروه مهندسین». */
const LEGACY_BRAND_FA = "گروه مهندسی کادوس";

/**
 * Normalize public brand wording so stale CMS settings still render correctly.
 * Does not invent names — only fixes the known singular/plural typo.
 */
export function normalizeCompanyBrandFa(value: string): string {
  if (!value.includes(LEGACY_BRAND_FA)) return value;
  return value.split(LEGACY_BRAND_FA).join(COMPANY_NAME_FA);
}
