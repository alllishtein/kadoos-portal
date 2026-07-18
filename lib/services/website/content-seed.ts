/**
 * Idempotent CMS seed payloads from static marketing modules (Sprint 9).
 * Used by bootstrap — never overwrites existing section/menu item rows.
 */

import type { Prisma, WebsiteMenuLocation } from "@prisma/client";

import {
  aboutFinalCta,
  aboutHero,
  aboutManagement,
  aboutMilestones,
  aboutMissionVision,
  aboutPhilosophy,
  aboutStory,
  aboutTimeline,
  aboutValues,
} from "@/lib/website/about-content";
import {
  careersBenefits,
  careersCulture,
  careersFinalCta,
  careersHero,
  careersProcess,
  careersWhy,
} from "@/lib/website/careers-content";
import {
  certificatesFinalCta,
  certificatesHero,
  certificatesIntro,
  websiteCertificates,
} from "@/lib/website/certificates-content";
import {
  contactCards,
  contactFinalCta,
  contactHero,
  contactHours,
  contactMap,
  contactMethods,
  contactOffice,
} from "@/lib/website/contact-content";
import {
  downloadCategories,
  downloadsFinalCta,
  downloadsHero,
  websiteDownloads,
} from "@/lib/website/downloads-content";
import {
  faqCategories,
  faqFinalCta,
  faqHero,
} from "@/lib/website/faq-content";
import {
  galleryCategories,
  galleryFinalCta,
  galleryHero,
  websiteGallery,
} from "@/lib/website/gallery-content";
import {
  homeFaqPreview,
  homeFinalCta,
  homeHero,
  homeIntro,
  homeNews,
  homeProjects,
  homeRecruitment,
  homeServices,
  homeStats,
  homeWhyItems,
} from "@/lib/website/home-content";
import {
  WEBSITE_FOOTER_COMPANY,
  WEBSITE_FOOTER_CONNECT,
  WEBSITE_FOOTER_CONTENT,
  WEBSITE_MORE_NAV,
  WEBSITE_PRIMARY_NAV,
} from "@/lib/website/nav";
import {
  projectCategories,
  projectStats,
  projectsCatalogIntro,
  projectsFeaturedIntro,
  projectsFinalCta,
  projectsHero,
  websiteProjects,
} from "@/lib/website/projects-content";
import {
  servicesFinalCta,
  servicesHero,
  servicesIntro,
  servicesMethod,
  websiteServices,
} from "@/lib/website/services-content";

type SectionSeed = {
  key: string;
  title?: string;
  sortOrder: number;
  data: Prisma.InputJsonValue;
};

function jsonData(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

export const HOME_SECTION_SEEDS: SectionSeed[] = [
  { key: "hero", title: "هیرو", sortOrder: 0, data: homeHero },
  { key: "intro", title: "معرفی", sortOrder: 1, data: homeIntro },
  { key: "stats", title: "آمار", sortOrder: 2, data: { items: homeStats } },
  { key: "services", title: "خدمات", sortOrder: 3, data: { items: homeServices } },
  { key: "projects", title: "پروژه‌ها", sortOrder: 4, data: { items: homeProjects } },
  { key: "why", title: "چرا کادوس", sortOrder: 5, data: { items: homeWhyItems } },
  { key: "recruitment", title: "همکاری", sortOrder: 6, data: homeRecruitment },
  { key: "news", title: "اخبار", sortOrder: 7, data: { items: homeNews } },
  { key: "faq", title: "FAQ", sortOrder: 8, data: { items: homeFaqPreview } },
  { key: "cta", title: "CTA", sortOrder: 9, data: homeFinalCta },
];

export const ABOUT_SECTION_SEEDS: SectionSeed[] = [
  { key: "hero", title: "هیرو", sortOrder: 0, data: aboutHero },
  { key: "story", title: "داستان", sortOrder: 1, data: aboutStory },
  { key: "timeline", title: "تاریخچه", sortOrder: 2, data: { items: aboutTimeline } },
  { key: "mission-vision", title: "ماموریت و چشم‌انداز", sortOrder: 3, data: aboutMissionVision },
  { key: "values", title: "ارزش‌ها", sortOrder: 4, data: { items: aboutValues } },
  { key: "philosophy", title: "فلسفه", sortOrder: 5, data: aboutPhilosophy },
  { key: "management", title: "پیام مدیریت", sortOrder: 6, data: aboutManagement },
  { key: "milestones", title: "دستاوردها", sortOrder: 7, data: { items: aboutMilestones } },
  { key: "cta", title: "CTA", sortOrder: 8, data: aboutFinalCta },
];

export const SERVICES_SECTION_SEEDS: SectionSeed[] = [
  { key: "hero", title: "هیرو", sortOrder: 0, data: servicesHero },
  { key: "intro", title: "معرفی", sortOrder: 1, data: servicesIntro },
  { key: "catalog", title: "کاتالوگ", sortOrder: 2, data: { items: websiteServices } },
  { key: "method", title: "روش کار", sortOrder: 3, data: servicesMethod },
  { key: "cta", title: "CTA", sortOrder: 4, data: servicesFinalCta },
];

export const PROJECTS_SECTION_SEEDS: SectionSeed[] = [
  { key: "hero", title: "هیرو", sortOrder: 0, data: projectsHero },
  { key: "categories", title: "دسته‌ها", sortOrder: 1, data: { items: projectCategories } },
  { key: "stats", title: "آمار", sortOrder: 2, data: { items: projectStats } },
  { key: "featured-intro", title: "معرفی ویژه", sortOrder: 3, data: projectsFeaturedIntro },
  { key: "catalog-intro", title: "معرفی فهرست", sortOrder: 4, data: projectsCatalogIntro },
  { key: "catalog", title: "پورتفolio", sortOrder: 5, data: { items: websiteProjects } },
  { key: "cta", title: "CTA", sortOrder: 6, data: projectsFinalCta },
];

export const CAREERS_SECTION_SEEDS: SectionSeed[] = [
  { key: "hero", title: "هیرو", sortOrder: 0, data: jsonData(careersHero) },
  { key: "intro", title: "چرا کادوس", sortOrder: 1, data: jsonData(careersWhy) },
  { key: "culture", title: "فرهنگ", sortOrder: 2, data: jsonData(careersCulture) },
  { key: "benefits", title: "مزایا", sortOrder: 3, data: jsonData(careersBenefits) },
  { key: "process", title: "فرآیند جذب", sortOrder: 4, data: jsonData(careersProcess) },
  { key: "cta", title: "CTA", sortOrder: 5, data: jsonData(careersFinalCta) },
];

export const CONTACT_SECTION_SEEDS: SectionSeed[] = [
  { key: "hero", title: "هیرو", sortOrder: 0, data: jsonData(contactHero) },
  { key: "office", title: "دفتر", sortOrder: 1, data: jsonData(contactOffice) },
  { key: "methods", title: "راه‌های ارتباطی", sortOrder: 2, data: { items: jsonData(contactMethods) } },
  {
    key: "departments",
    title: "مسیرها / واحدها",
    sortOrder: 3,
    data: { items: jsonData(contactCards) },
  },
  { key: "hours", title: "ساعات کاری", sortOrder: 4, data: { items: jsonData(contactHours) } },
  { key: "map", title: "نقشه", sortOrder: 5, data: jsonData(contactMap) },
  { key: "cta", title: "CTA", sortOrder: 6, data: jsonData(contactFinalCta) },
];

export const FAQ_SECTION_SEEDS: SectionSeed[] = [
  { key: "hero", title: "هیرو", sortOrder: 0, data: jsonData(faqHero) },
  {
    key: "categories",
    title: "دسته‌ها و سوالات",
    sortOrder: 1,
    data: { items: jsonData(faqCategories) },
  },
  { key: "cta", title: "CTA", sortOrder: 2, data: jsonData(faqFinalCta) },
];

export const GALLERY_SECTION_SEEDS: SectionSeed[] = [
  { key: "hero", title: "هیرو", sortOrder: 0, data: jsonData(galleryHero) },
  {
    key: "albums",
    title: "معرفی آلبوم",
    sortOrder: 1,
    data: {
      eyebrow: "// ALBUMS",
      title: "آرشیو تصویری",
      description: "فیلتر دسته‌بندی روی محتوای گالری اعمال می‌شود.",
    },
  },
  {
    key: "categories",
    title: "دسته‌ها",
    sortOrder: 2,
    data: { items: jsonData(galleryCategories) },
  },
  {
    key: "catalog",
    title: "تصاویر",
    sortOrder: 3,
    data: { items: jsonData(websiteGallery) },
  },
  {
    key: "featured",
    title: "ویژه",
    sortOrder: 4,
    data: { items: jsonData(websiteGallery.slice(0, 3)) },
  },
  { key: "cta", title: "CTA", sortOrder: 5, data: jsonData(galleryFinalCta) },
];

export const CERTIFICATES_SECTION_SEEDS: SectionSeed[] = [
  { key: "hero", title: "هیرو", sortOrder: 0, data: jsonData(certificatesHero) },
  { key: "intro", title: "معرفی", sortOrder: 1, data: jsonData(certificatesIntro) },
  {
    key: "groups",
    title: "گروه‌ها",
    sortOrder: 2,
    data: {
      items: [
        {
          id: "all",
          title: "همه گواهینامه‌ها",
          description: "فهرست عمومی مدارک اعتبارسنجی.",
        },
      ],
    },
  },
  {
    key: "catalog",
    title: "فهرست گواهینامه‌ها",
    sortOrder: 3,
    data: { items: jsonData(websiteCertificates) },
  },
  { key: "cta", title: "CTA", sortOrder: 4, data: jsonData(certificatesFinalCta) },
];

export const DOWNLOADS_SECTION_SEEDS: SectionSeed[] = [
  { key: "hero", title: "هیرو", sortOrder: 0, data: jsonData(downloadsHero) },
  {
    key: "categories",
    title: "دسته‌ها",
    sortOrder: 1,
    data: { items: jsonData(downloadCategories) },
  },
  {
    key: "catalog",
    title: "فایل‌ها",
    sortOrder: 2,
    data: { items: jsonData(websiteDownloads) },
  },
  { key: "cta", title: "CTA", sortOrder: 3, data: jsonData(downloadsFinalCta) },
];

export const PAGE_SECTION_SEEDS: Record<string, SectionSeed[]> = {
  home: HOME_SECTION_SEEDS,
  about: ABOUT_SECTION_SEEDS,
  services: SERVICES_SECTION_SEEDS,
  projects: PROJECTS_SECTION_SEEDS,
  careers: CAREERS_SECTION_SEEDS,
  contact: CONTACT_SECTION_SEEDS,
  faq: FAQ_SECTION_SEEDS,
  gallery: GALLERY_SECTION_SEEDS,
  certificates: CERTIFICATES_SECTION_SEEDS,
  downloads: DOWNLOADS_SECTION_SEEDS,
};

export const MENU_ITEM_SEEDS: {
  location: WebsiteMenuLocation;
  items: { label: string; href: string; sortOrder: number }[];
}[] = [
  {
    location: "HEADER",
    items: [
      ...WEBSITE_PRIMARY_NAV.map((link, index) => ({
        label: link.label,
        href: link.href,
        sortOrder: index,
      })),
      ...WEBSITE_MORE_NAV.map((link, index) => ({
        label: link.label,
        href: link.href,
        sortOrder: 10 + index,
      })),
    ],
  },
  {
    location: "FOOTER_COMPANY",
    items: WEBSITE_FOOTER_COMPANY.map((link, index) => ({
      label: link.label,
      href: link.href,
      sortOrder: index,
    })),
  },
  {
    location: "FOOTER_CONTENT",
    items: WEBSITE_FOOTER_CONTENT.map((link, index) => ({
      label: link.label,
      href: link.href,
      sortOrder: index,
    })),
  },
  {
    location: "FOOTER_CONNECT",
    items: WEBSITE_FOOTER_CONNECT.map((link, index) => ({
      label: link.label,
      href: link.href,
      sortOrder: index,
    })),
  },
];
