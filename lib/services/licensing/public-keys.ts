import { createPublicKey, type KeyObject } from "node:crypto";

import { LicenseServiceError } from "./errors";

const DEFAULT_KEY_ID = "default";

let cachedKeysJson: string | null = null;
let cachedKeyMap: Map<string, KeyObject> | null = null;
let cachedSinglePem: string | null = null;
let cachedSingleKey: KeyObject | null = null;

function parsePublicKeysJson(raw: string): Map<string, KeyObject> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new LicenseServiceError(
      "Invalid LICENSE_PUBLIC_KEYS_JSON",
      "VALIDATION",
    );
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new LicenseServiceError(
      "LICENSE_PUBLIC_KEYS_JSON must be an object",
      "VALIDATION",
    );
  }

  const map = new Map<string, KeyObject>();
  for (const [keyId, pem] of Object.entries(parsed)) {
    if (typeof pem !== "string" || !pem.trim()) {
      throw new LicenseServiceError(
        `Invalid PEM for keyId "${keyId}"`,
        "VALIDATION",
      );
    }
    try {
      map.set(keyId, createPublicKey(pem));
    } catch {
      throw new LicenseServiceError(
        `Cannot import public key for keyId "${keyId}"`,
        "VALIDATION",
      );
    }
  }

  if (map.size === 0) {
    throw new LicenseServiceError(
      "LICENSE_PUBLIC_KEYS_JSON is empty",
      "VALIDATION",
    );
  }

  return map;
}

function loadSingleDefaultKey(pem: string): KeyObject {
  try {
    return createPublicKey(pem);
  } catch {
    throw new LicenseServiceError(
      "Cannot import LICENSE_PUBLIC_KEY_PEM",
      "VALIDATION",
    );
  }
}

/**
 * Resolve Ed25519 public key for a payload keyId.
 * LICENSE_PUBLIC_KEYS_JSON map first; LICENSE_PUBLIC_KEY_PEM only when keyId === "default".
 */
export function resolvePublicKey(keyId: string): KeyObject {
  const keysJsonRaw = process.env.LICENSE_PUBLIC_KEYS_JSON?.trim();
  if (keysJsonRaw) {
    if (cachedKeysJson !== keysJsonRaw || !cachedKeyMap) {
      cachedKeysJson = keysJsonRaw;
      cachedKeyMap = parsePublicKeysJson(keysJsonRaw);
    }
    const key = cachedKeyMap.get(keyId);
    if (!key) {
      throw new LicenseServiceError(`Unknown keyId "${keyId}"`, "VALIDATION");
    }
    return key;
  }

  const singlePem = process.env.LICENSE_PUBLIC_KEY_PEM?.trim();
  if (singlePem) {
    if (keyId !== DEFAULT_KEY_ID) {
      throw new LicenseServiceError(`Unknown keyId "${keyId}"`, "VALIDATION");
    }
    if (cachedSinglePem !== singlePem || !cachedSingleKey) {
      cachedSinglePem = singlePem;
      cachedSingleKey = loadSingleDefaultKey(singlePem);
    }
    return cachedSingleKey;
  }

  throw new LicenseServiceError(
    "No license public key configured",
    "VALIDATION",
  );
}

/** @internal Test hook — clears env-derived key caches between cases. */
export function resetPublicKeyCache(): void {
  cachedKeysJson = null;
  cachedKeyMap = null;
  cachedSinglePem = null;
  cachedSingleKey = null;
}
