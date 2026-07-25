import assert from "node:assert/strict";
import crypto from "node:crypto";
import { afterEach, describe, it } from "node:test";

import { LicensedModule } from "@prisma/client";

import { LicenseServiceError } from "./errors";
import { resetPublicKeyCache } from "./public-keys";
import { verifyLicenseKey } from "./verify";

// TEST-ONLY Ed25519 keypair — generated inline; never use in production or vendor tooling.
const TEST_KEY_ID = "test-m1";
const { privateKey, publicKey } = crypto.generateKeyPairSync("ed25519");
const TEST_PUBLIC_PEM = publicKey.export({ type: "spki", format: "pem" });

function base64urlEncode(buf: Buffer): string {
  return buf.toString("base64url");
}

function signTestLicense(payload: Record<string, unknown>): string {
  const payloadBytes = Buffer.from(JSON.stringify(payload), "utf8");
  const signature = crypto.sign(null, payloadBytes, privateKey);
  return `${base64urlEncode(payloadBytes)}.${base64urlEncode(signature)}`;
}

function basePayload(overrides: Record<string, unknown> = {}) {
  return {
    customerLabel: "Acme Demo",
    modules: [LicensedModule.TICKETS, LicensedModule.DASHBOARD],
    issuedAt: "2026-07-21T10:00:00.000Z",
    keyId: TEST_KEY_ID,
    ...overrides,
  };
}

function setTestPublicKeysEnv() {
  process.env.LICENSE_PUBLIC_KEYS_JSON = JSON.stringify({
    [TEST_KEY_ID]: TEST_PUBLIC_PEM,
  });
  delete process.env.LICENSE_PUBLIC_KEY_PEM;
  resetPublicKeyCache();
}

describe("verifyLicenseKey", () => {
  afterEach(() => {
    delete process.env.LICENSE_PUBLIC_KEYS_JSON;
    delete process.env.LICENSE_PUBLIC_KEY_PEM;
    resetPublicKeyCache();
  });

  it("accepts a valid signature and returns normalized claims", () => {
    setTestPublicKeysEnv();
    const raw = signTestLicense(basePayload());

    const claims = verifyLicenseKey(raw);

    assert.equal(claims.customerLabel, "Acme Demo");
    assert.deepEqual(claims.modules, [
      LicensedModule.DASHBOARD,
      LicensedModule.TICKETS,
    ]);
    assert.equal(claims.keyId, TEST_KEY_ID);
    assert.equal(claims.tier, null);
    assert.equal(claims.expiresAt, null);
    assert.ok(claims.issuedAt instanceof Date);
  });

  it("rejects an expired license", () => {
    setTestPublicKeysEnv();
    const raw = signTestLicense(
      basePayload({ expiresAt: "2020-01-01T00:00:00.000Z" }),
    );

    assert.throws(
      () => verifyLicenseKey(raw),
      (error: unknown) => {
        assert.ok(error instanceof LicenseServiceError);
        assert.equal(error.code, "VALIDATION");
        assert.match(error.message, /expired/i);
        return true;
      },
    );
  });

  it("rejects a tampered payload (single-byte flip)", () => {
    setTestPublicKeysEnv();
    const raw = signTestLicense(basePayload());
    const dot = raw.indexOf(".");
    const payloadPart = raw.slice(0, dot);
    const signaturePart = raw.slice(dot + 1);
    const payloadText = Buffer.from(payloadPart, "base64url").toString("utf8");
    const tamperedText = payloadText.replace("Acme Demo", "Acme Demp");
    const tamperedPayloadPart = Buffer.from(tamperedText, "utf8").toString(
      "base64url",
    );
    const tampered = `${tamperedPayloadPart}.${signaturePart}`;

    assert.throws(
      () => verifyLicenseKey(tampered),
      (error: unknown) => {
        assert.ok(error instanceof LicenseServiceError);
        assert.equal(error.code, "VALIDATION");
        assert.match(error.message, /signature/i);
        return true;
      },
    );
  });

  it("rejects an unknown keyId", () => {
    setTestPublicKeysEnv();
    const raw = signTestLicense(basePayload({ keyId: "missing-key-id" }));

    assert.throws(
      () => verifyLicenseKey(raw),
      (error: unknown) => {
        assert.ok(error instanceof LicenseServiceError);
        assert.equal(error.code, "VALIDATION");
        assert.match(error.message, /Unknown keyId/i);
        return true;
      },
    );
  });

  it("still verifies a superseded key string cryptographically (stateless verify)", () => {
    setTestPublicKeysEnv();
    const raw = signTestLicense(
      basePayload({
        tier: "TRIAL",
        modules: [LicensedModule.RECRUITMENT],
      }),
    );

    const first = verifyLicenseKey(raw);
    const second = verifyLicenseKey(raw);

    assert.deepEqual(second.modules, first.modules);
    assert.equal(second.tier, "TRIAL");
    assert.equal(second.modules[0], LicensedModule.RECRUITMENT);
  });
});
