/**
 * Repair stale CMS brand typo: «گروه مهندسی کادوس» → «گروه مهندسین کادوس».
 * Safe to re-run; only updates exact legacy strings.
 */
import { Prisma } from "@prisma/client";

import { COMPANY_NAME_FA } from "@/lib/brand/constants";
import { prisma } from "@/lib/db/prisma";

const LEGACY = "گروه مهندسی کادوس";

function repairJson(value: unknown): { next: unknown; changed: boolean } {
  if (typeof value === "string") {
    if (!value.includes(LEGACY)) return { next: value, changed: false };
    return {
      next: value.split(LEGACY).join(COMPANY_NAME_FA),
      changed: true,
    };
  }
  if (Array.isArray(value)) {
    let changed = false;
    const next = value.map((item) => {
      const r = repairJson(item);
      if (r.changed) changed = true;
      return r.next;
    });
    return { next, changed };
  }
  if (value && typeof value === "object") {
    let changed = false;
    const next: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      const r = repairJson(v);
      if (r.changed) changed = true;
      next[k] = r.next;
    }
    return { next, changed };
  }
  return { next: value, changed: false };
}

async function main() {
  let settingsFixed = 0;
  for (const key of ["companyName", "footerCopyright"] as const) {
    const row = await prisma.websiteSetting.findUnique({ where: { key } });
    if (!row) continue;
    const repaired = repairJson(row.value);
    if (!repaired.changed) continue;
    await prisma.websiteSetting.update({
      where: { key },
      data: { value: repaired.next as Prisma.InputJsonValue },
    });
    settingsFixed += 1;
    console.log(`updated setting ${key}`);
  }

  const sections = await prisma.websiteSection.findMany({
    select: { id: true, key: true, data: true, page: { select: { slug: true } } },
  });
  let sectionsFixed = 0;
  for (const section of sections) {
    const repaired = repairJson(section.data);
    if (!repaired.changed) continue;
    await prisma.websiteSection.update({
      where: { id: section.id },
      data: { data: repaired.next as Prisma.InputJsonValue },
    });
    sectionsFixed += 1;
    console.log(`updated section ${section.page.slug}/${section.key}`);
  }

  console.log(
    `done: settings=${settingsFixed} sections=${sectionsFixed} brand=${COMPANY_NAME_FA}`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
