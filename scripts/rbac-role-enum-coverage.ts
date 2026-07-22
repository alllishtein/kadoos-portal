#!/usr/bin/env npx tsx
/**
 * Soft coverage gate for ADR-037 M4.
 * Lists lib/services files that still compare actor.role / role === for ACL
 * (excluding permissions.ts dual-read helpers and known justified paths).
 *
 * Exit 0 always — informational unless --strict is passed.
 * Run: npx tsx scripts/rbac-role-enum-coverage.ts
 *      npx tsx scripts/rbac-role-enum-coverage.ts --strict
 */
import { execSync } from "node:child_process";
import path from "node:path";

const ROOT = path.join(__dirname, "..");
const STRICT = process.argv.includes("--strict");

const ALLOW_PATH_SUBSTRINGS = [
  "/permissions.ts",
  "/legacy-map.ts",
  "/seed-system-roles.ts",
  "/resolve.ts",
  "/visibility.ts", // ticketWhere still uses role nuance for empty membership
  "/transitions.ts", // payroll UI status helpers still role-aware
  "/change-role.ts",
  "/deactivate-user.ts",
  "/onboard-on-approve.ts",
];

function main() {
  const out = execSync(
    `rg -n "actor\\.role\\s*===|role\\s*===\\s*\\"" lib/services --glob '*.ts' || true`,
    { cwd: ROOT, encoding: "utf8", shell: "/bin/zsh" },
  );

  const lines = out
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .filter((line) => !ALLOW_PATH_SUBSTRINGS.some((a) => line.includes(a)));

  console.log("=== RBAC role-enum coverage (informational) ===");
  console.log(`Hits outside allowlist: ${lines.length}`);
  for (const line of lines.slice(0, 80)) {
    console.log(line);
  }
  if (lines.length > 80) console.log(`… ${lines.length - 80} more`);

  if (STRICT && lines.length > 0) {
    process.exitCode = 1;
  }
}

main();
