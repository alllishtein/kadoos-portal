/**
 * Smoke: argon2 native binary loads and can hash/verify.
 * Run: npx tsx scripts/verify-argon2.ts
 */
import { probeArgon2 } from "../lib/auth/password";

async function main() {
  const ok = await probeArgon2();
  if (!ok) {
    console.error("ARGON2_PROBE_FAILED");
    process.exit(1);
  }
  console.log("ARGON2_PROBE_OK");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
