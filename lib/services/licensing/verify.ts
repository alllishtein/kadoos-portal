import { createHash, verify } from "node:crypto";

import { LicenseServiceError } from "./errors";
import {
  claimsFromPayload,
  licensePayloadSchema,
  type LicensePayload,
} from "./payload-schema";
import { resolvePublicKey } from "./public-keys";
import type { LicenseClaims } from "./types";

function decodeBase64Url(part: string, label: string): Buffer {
  try {
    return Buffer.from(part, "base64url");
  } catch {
    throw new LicenseServiceError(`Invalid base64url ${label}`, "VALIDATION");
  }
}

function assertNotExpired(payload: LicensePayload) {
  if (!payload.expiresAt) return;
  const expiresAt = new Date(payload.expiresAt);
  if (expiresAt.getTime() <= Date.now()) {
    throw new LicenseServiceError("License expired", "VALIDATION");
  }
}

/**
 * Decode wire format, verify Ed25519 signature, validate schema, and return
 * normalized claims. Cryptographic verification is stateless (DB supersede
 * status is ignored).
 */
export function verifyLicenseKey(raw: string): LicenseClaims {
  const trimmed = raw.trim();
  const dotIndex = trimmed.indexOf(".");
  if (dotIndex <= 0 || dotIndex === trimmed.length - 1) {
    throw new LicenseServiceError("Invalid license format", "VALIDATION");
  }

  const payloadPart = trimmed.slice(0, dotIndex);
  const signaturePart = trimmed.slice(dotIndex + 1);
  if (signaturePart.includes(".")) {
    throw new LicenseServiceError("Invalid license format", "VALIDATION");
  }

  const payloadBytes = decodeBase64Url(payloadPart, "payload");
  const signatureBytes = decodeBase64Url(signaturePart, "signature");

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(payloadBytes.toString("utf8"));
  } catch {
    throw new LicenseServiceError("Invalid license payload JSON", "VALIDATION");
  }

  const parsed = licensePayloadSchema.safeParse(parsedJson);
  if (!parsed.success) {
    throw new LicenseServiceError("Invalid license payload", "VALIDATION");
  }

  const publicKey = resolvePublicKey(parsed.data.keyId);
  const signatureValid = verify(
    null,
    payloadBytes,
    publicKey,
    signatureBytes,
  );
  if (!signatureValid) {
    throw new LicenseServiceError("Invalid signature", "VALIDATION");
  }

  assertNotExpired(parsed.data);

  return claimsFromPayload(parsed.data);
}

export function hashLicenseKey(raw: string): string {
  return createHash("sha256").update(raw.trim()).digest("hex");
}
