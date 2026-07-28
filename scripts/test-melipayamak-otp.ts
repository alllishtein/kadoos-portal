/**
 * Quick Melipayamak OTP smoke test (reads .env, does not print secrets).
 * Usage: npx tsx scripts/test-melipayamak-otp.ts 09120000000
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function loadEnv(): void {
  const envPath = resolve(process.cwd(), ".env");
  const raw = readFileSync(envPath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    if (!line || line.trim().startsWith("#")) continue;
    const i = line.indexOf("=");
    if (i < 0) continue;
    const key = line.slice(0, i).trim();
    let value = line.slice(i + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

async function main(): Promise<void> {
  loadEnv();
  const to = process.argv[2]?.trim();
  if (!to) {
    console.error("Usage: npx tsx scripts/test-melipayamak-otp.ts <mobile>");
    process.exit(1);
  }

  const { deliverMelipayamakOtp } = await import(
    "../lib/providers/sms/melipayamak-otp"
  );
  const bodyId = Number(process.env.MELIPAYAMAK_OTP_BODY_ID);
  const code = await deliverMelipayamakOtp(
    to,
    Number.isFinite(bodyId) ? bodyId : undefined,
  );
  console.log("OK — OTP delivery succeeded (code length:", code.length, ")");
}

main().catch((error) => {
  console.error("FAILED —", error instanceof Error ? error.message : error);
  process.exit(1);
});
