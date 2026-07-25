import { LicensedModule } from "@prisma/client";
import { z } from "zod";

const licensedModuleSchema = z.nativeEnum(LicensedModule);

export const licensePayloadSchema = z.object({
  customerLabel: z.string().trim().min(1).max(200),
  modules: z
    .array(licensedModuleSchema)
    .min(1)
    .transform((modules) => [...new Set(modules)].sort()),
  issuedAt: z.string().datetime({ offset: true }),
  expiresAt: z.string().datetime({ offset: true }).optional(),
  tier: z.string().trim().min(1).max(50).optional(),
  keyId: z.string().trim().min(1).max(64),
});

export type LicensePayload = z.infer<typeof licensePayloadSchema>;

export function claimsFromPayload(payload: LicensePayload) {
  return {
    customerLabel: payload.customerLabel,
    modules: payload.modules,
    issuedAt: new Date(payload.issuedAt),
    expiresAt: payload.expiresAt ? new Date(payload.expiresAt) : null,
    tier: payload.tier ?? null,
    keyId: payload.keyId,
  };
}
