import { prisma } from "@/lib/db/prisma";
import {
  COMPANY_CONTACT_INFO_SETTING,
} from "@/lib/constants/company";
import {
  contactMap,
  contactMethods,
  contactOffice,
} from "@/lib/website/contact-content";

function jsonData<T>(value: T) {
  return JSON.parse(JSON.stringify(value)) as T;
}

/**
 * Push canonical company contact data into CMS settings and the contact page sections.
 * Safe to re-run after deploy (idempotent upsert).
 */
export async function syncCompanyContactToCms() {
  await prisma.websiteSetting.upsert({
    where: { key: "contactInfo" },
    create: {
      key: "contactInfo",
      value: jsonData(COMPANY_CONTACT_INFO_SETTING),
    },
    update: {
      value: jsonData(COMPANY_CONTACT_INFO_SETTING),
    },
  });

  const page = await prisma.websitePage.findUnique({
    where: { slug: "contact" },
    select: { id: true },
  });
  if (!page) {
    return { settingsUpdated: true, sectionsUpdated: 0 };
  }

  const sectionPayloads = [
    { key: "office", title: "دفتر", sortOrder: 1, data: jsonData(contactOffice) },
    {
      key: "methods",
      title: "راه‌های ارتباطی",
      sortOrder: 2,
      data: { items: jsonData(contactMethods) },
    },
    { key: "map", title: "نقشه", sortOrder: 5, data: jsonData(contactMap) },
  ] as const;

  let sectionsUpdated = 0;
  for (const section of sectionPayloads) {
    await prisma.websiteSection.upsert({
      where: {
        pageId_key: { pageId: page.id, key: section.key },
      },
      create: {
        pageId: page.id,
        key: section.key,
        title: section.title,
        sortOrder: section.sortOrder,
        isVisible: true,
        data: section.data,
      },
      update: {
        title: section.title,
        data: section.data,
        isVisible: true,
      },
    });
    sectionsUpdated += 1;
  }

  return { settingsUpdated: true, sectionsUpdated };
}
