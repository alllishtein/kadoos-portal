import { hash, verify } from "@node-rs/argon2";

const ARGON2_OPTIONS = {
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
};

export class PasswordCryptoError extends Error {
  constructor(message = "Password crypto failed") {
    super(message);
    this.name = "PasswordCryptoError";
  }
}

/**
 * argon2id hash. Never let native/@node-rs failures escape as unhandled
 * rejections that can take down the Node process — catch and wrap.
 */
export async function hashPassword(plain: string): Promise<string> {
  try {
    return await hash(plain, ARGON2_OPTIONS);
  } catch (error) {
    console.error("[password] argon2 hash failed", error);
    throw new PasswordCryptoError();
  }
}

export async function verifyPassword(
  hashValue: string,
  plain: string,
): Promise<boolean> {
  try {
    return await verify(hashValue, plain);
  } catch (error) {
    console.error("[password] argon2 verify failed", error);
    return false;
  }
}

/** Smoke / preflight — returns false if native binary is broken. */
export async function probeArgon2(): Promise<boolean> {
  try {
    const h = await hash("probe-ok", {
      memoryCost: 1024,
      timeCost: 1,
      parallelism: 1,
    });
    return await verify(h, "probe-ok");
  } catch (error) {
    console.error("[password] argon2 probe failed", error);
    return false;
  }
}
