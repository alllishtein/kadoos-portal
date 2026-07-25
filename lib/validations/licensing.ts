import { z } from "zod";

/** Max wire-format license string (base64url payload + signature). */
export const LICENSE_KEY_MAX_LENGTH = 16_384;

export const applyLicenseSchema = z.object({
  licenseKey: z
    .string()
    .trim()
    .min(1, "کلید مجوز الزامی است.")
    .max(LICENSE_KEY_MAX_LENGTH, "کلید مجوز بیش از حد طولانی است."),
});

export type ApplyLicenseInput = z.infer<typeof applyLicenseSchema>;
