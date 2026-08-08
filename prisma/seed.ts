import "dotenv/config";

import {
  CompanyKind,
  NotificationChannel,
  NotificationEventKey,
  PrismaClient,
  Role,
} from "@prisma/client";

import { SEED_DEPARTMENTS } from "../lib/constants/departments";
import { SEED_DEPARTMENT_SLA_HOURS } from "../lib/constants/ticket-sla";
import { shouldSeedDemoStaffUsers } from "../lib/constants/demo-users";
import { seedSystemAppRoles } from "../lib/auth/permissions/seed-system-roles";
import { NOTIFICATION_CATALOG } from "../lib/services/notifications/catalog";
import { emitNotification } from "../lib/services/notifications/emit";

const prisma = new PrismaClient();

const SEED_COMPANIES: {
  name: string;
  nameEn: string;
  kind: CompanyKind;
  sortOrder: number;
}[] = [
  // 3 consultant / design firms
  {
    name: "مهندسین مشاور کادوس",
    nameEn: "Kadoos Consulting Engineers",
    kind: CompanyKind.CONSULTANT,
    sortOrder: 1,
  },
  {
    name: "مهندسین مشاور نقش‌پرداز",
    nameEn: "Naghshpardaz Consulting Engineers",
    kind: CompanyKind.CONSULTANT,
    sortOrder: 2,
  },
  {
    name: "مهندسین مشاور سازه‌گستر",
    nameEn: "Sazehgostar Consulting Engineers",
    kind: CompanyKind.CONSULTANT,
    sortOrder: 3,
  },
  // 5 contractor firms
  {
    name: "پیمانکاری ساختمانی کادوس",
    nameEn: "Kadoos Construction Contracting",
    kind: CompanyKind.CONTRACTOR,
    sortOrder: 4,
  },
  {
    name: "پیمانکاری ابنیه پایدار",
    nameEn: "Paydar Building Contracting",
    kind: CompanyKind.CONTRACTOR,
    sortOrder: 5,
  },
  {
    name: "پیمانکاری تاسیسات آریا",
    nameEn: "Aria MEP Contracting",
    kind: CompanyKind.CONTRACTOR,
    sortOrder: 6,
  },
  {
    name: "پیمانکاری برق و کنترل هوشمند",
    nameEn: "Smart Power Contracting",
    kind: CompanyKind.CONTRACTOR,
    sortOrder: 7,
  },
  {
    name: "پیمانکاری عمرانی البرز",
    nameEn: "Alborz Civil Contracting",
    kind: CompanyKind.CONTRACTOR,
    sortOrder: 8,
  },
];

async function main() {
  for (const dept of SEED_DEPARTMENTS) {
    const defaultSlaHours = SEED_DEPARTMENT_SLA_HOURS[dept.slug] ?? null;
    await prisma.department.upsert({
      where: { slug: dept.slug },
      update: { nameFa: dept.nameFa, defaultSlaHours },
      create: {
        slug: dept.slug,
        nameFa: dept.nameFa,
        defaultSlaHours,
      },
    });
  }

  for (const company of SEED_COMPANIES) {
    const existing = await prisma.company.findFirst({
      where: { name: company.name },
    });

    if (existing) {
      await prisma.company.update({
        where: { id: existing.id },
        data: {
          nameEn: company.nameEn,
          kind: company.kind,
          sortOrder: company.sortOrder,
          isActive: true,
        },
      });
    } else {
      await prisma.company.create({ data: company });
    }
  }

  const adminMobile = process.env.SEED_SUPER_ADMIN_MOBILE ?? "09120000000";
  const adminName = process.env.SEED_SUPER_ADMIN_NAME ?? "مدیر ارشد دمو";

  const admin = await prisma.user.upsert({
    where: { mobile: adminMobile },
    update: {
      name: adminName,
      role: Role.SUPER_ADMIN,
      isActive: true,
    },
    create: {
      mobile: adminMobile,
      name: adminName,
      role: Role.SUPER_ADMIN,
      isActive: true,
    },
  });

  const generalDepartment = await prisma.department.findUnique({
    where: { slug: "general" },
  });

  if (generalDepartment) {
    await prisma.departmentOperator.upsert({
      where: {
        departmentId_userId: {
          departmentId: generalDepartment.id,
          userId: admin.id,
        },
      },
      update: {},
      create: {
        departmentId: generalDepartment.id,
        userId: admin.id,
      },
    });
  }

  const primaryCompany = await prisma.company.findFirst({
    where: { kind: CompanyKind.CONSULTANT },
    orderBy: { sortOrder: "asc" },
  });

  if (primaryCompany) {
    const existingProject = await prisma.project.findFirst({
      where: { code: "DEMO-001" },
    });

    if (!existingProject) {
      await prisma.project.create({
        data: {
          name: "پروژه نمونه دمو",
          code: "DEMO-001",
          companyId: primaryCompany.id,
          isActive: true,
        },
      });
    }
  }

  const demoProject = await prisma.project.findFirst({
    where: { code: "DEMO-001" },
  });

  const seedDemoStaff = shouldSeedDemoStaffUsers();
  let opsManager: { id: string } | null = null;
  let inspector: { id: string } | null = null;
  let hrManager: { id: string } | null = null;
  let financeManager: { id: string } | null = null;
  let opsManagerMobile: string | null = null;
  let inspectorMobile: string | null = null;
  let hrMobile: string | null = null;
  let financeMobile: string | null = null;

  if (seedDemoStaff) {
    opsManagerMobile =
      process.env.SEED_OPERATIONS_MANAGER_MOBILE ?? "09120000001";
    const opsManagerName =
      process.env.SEED_OPERATIONS_MANAGER_NAME ?? "مدیر عملیات دمو";

    opsManager = await prisma.user.upsert({
      where: { mobile: opsManagerMobile },
      update: {
        name: opsManagerName,
        role: Role.OPERATIONS_MANAGER,
        isActive: true,
      },
      create: {
        mobile: opsManagerMobile,
        name: opsManagerName,
        role: Role.OPERATIONS_MANAGER,
        isActive: true,
      },
    });

    inspectorMobile =
      process.env.SEED_FIELD_INSPECTOR_MOBILE ?? "09120000002";
    const inspectorName =
      process.env.SEED_FIELD_INSPECTOR_NAME ?? "ناظر کارگاهی دمو";

    inspector = await prisma.user.upsert({
      where: { mobile: inspectorMobile },
      update: {
        name: inspectorName,
        role: Role.FIELD_INSPECTOR,
        isActive: true,
      },
      create: {
        mobile: inspectorMobile,
        name: inspectorName,
        role: Role.FIELD_INSPECTOR,
        isActive: true,
      },
    });

    if (demoProject && inspector) {
      await prisma.projectAssignment.upsert({
        where: {
          projectId_userId: {
            projectId: demoProject.id,
            userId: inspector.id,
          },
        },
        update: {},
        create: {
          projectId: demoProject.id,
          userId: inspector.id,
        },
      });
    }

    hrMobile = process.env.SEED_HR_MANAGER_MOBILE ?? "09120000003";
    const hrName = process.env.SEED_HR_MANAGER_NAME ?? "مدیر منابع انسانی دمو";
    hrManager = await prisma.user.upsert({
      where: { mobile: hrMobile },
      update: { name: hrName, role: Role.HR_MANAGER, isActive: true },
      create: {
        mobile: hrMobile,
        name: hrName,
        role: Role.HR_MANAGER,
        isActive: true,
      },
    });

    financeMobile =
      process.env.SEED_FINANCE_MANAGER_MOBILE ?? "09120000004";
    const financeName =
      process.env.SEED_FINANCE_MANAGER_NAME ?? "مدیر مالی دمو";
    financeManager = await prisma.user.upsert({
      where: { mobile: financeMobile },
      update: {
        name: financeName,
        role: Role.FINANCE_MANAGER,
        isActive: true,
      },
      create: {
        mobile: financeMobile,
        name: financeName,
        role: Role.FINANCE_MANAGER,
        isActive: true,
      },
    });
  } else {
    console.log(
      "Seed: skipping demo staff users (production / SEED_DEMO_USERS=false).",
    );
  }

  const payrollSeedUsers = [
    { user: admin, employeeNumber: "EMP-ADMIN" },
    ...(opsManager
      ? [{ user: opsManager, employeeNumber: "EMP-OPS" as const }]
      : []),
    ...(inspector
      ? [{ user: inspector, employeeNumber: "EMP-INSP" as const }]
      : []),
    ...(hrManager
      ? [{ user: hrManager, employeeNumber: "EMP-HR" as const }]
      : []),
    ...(financeManager
      ? [{ user: financeManager, employeeNumber: "EMP-FIN" as const }]
      : []),
  ];

  let employeeProfileCount = 0;
  for (const row of payrollSeedUsers) {
    await prisma.employeeProfile.upsert({
      where: { userId: row.user.id },
      update: {
        employeeNumber: row.employeeNumber,
        isPayrollActive: true,
        departmentId: generalDepartment?.id ?? null,
      },
      create: {
        userId: row.user.id,
        employeeNumber: row.employeeNumber,
        isPayrollActive: true,
        departmentId: generalDepartment?.id ?? null,
        hireDate: new Date("2024-01-01"),
      },
    });
    employeeProfileCount += 1;
  }

  let templateCount = 0;
  for (const eventKey of Object.keys(
    NOTIFICATION_CATALOG,
  ) as NotificationEventKey[]) {
    const entry = NOTIFICATION_CATALOG[eventKey];
    for (const channel of Object.keys(entry.defaults) as NotificationChannel[]) {
      const tpl = entry.defaults[channel as "IN_APP" | "SMS" | "EMAIL"];
      if (!tpl) continue;
      await prisma.notificationTemplate.upsert({
        where: {
          eventKey_channel_locale: {
            eventKey,
            channel,
            locale: "fa",
          },
        },
        update: {
          subject: tpl.subject ?? null,
          titleTemplate: tpl.titleTemplate ?? null,
          bodyTemplate: tpl.bodyTemplate,
          isActive: true,
        },
        create: {
          eventKey,
          channel,
          locale: "fa",
          subject: tpl.subject ?? null,
          titleTemplate: tpl.titleTemplate ?? null,
          bodyTemplate: tpl.bodyTemplate,
          isActive: true,
        },
      });
      templateCount += 1;
    }
  }

  const testEmit = await emitNotification({
    recipientUserIds: [admin.id],
    eventKey: NotificationEventKey.SYSTEM_TEST,
    vars: { message: "اعلان آزمایشی seed — پلتفرم اعلان‌ها آماده است." },
    href: "/notifications",
  });

  await seedSystemAppRoles(prisma);
  const { ensureSiteFeatureDefaults } = await import(
    "../lib/services/site-features"
  );
  await ensureSiteFeatureDefaults();

  console.log("Seed complete:");
  console.log(`  - Departments: ${SEED_DEPARTMENTS.length}`);
  console.log(`  - Companies: ${SEED_COMPANIES.length}`);
  console.log(`  - Super admin mobile: ${adminMobile}`);
  console.log(`  - Demo staff seeded: ${seedDemoStaff}`);
  if (seedDemoStaff) {
    console.log(`  - Operations manager mobile: ${opsManagerMobile}`);
    console.log(`  - Field inspector mobile: ${inspectorMobile}`);
    console.log(`  - HR manager mobile: ${hrMobile}`);
    console.log(`  - Finance manager mobile: ${financeMobile}`);
    console.log(`  - Ops manager id: ${opsManager?.id ?? "—"}`);
    console.log(
      `  - Inspector assigned to DEMO-001: ${Boolean(demoProject && inspector)}`,
    );
  }
  console.log(`  - Employee profiles upserted: ${employeeProfileCount}`);
  console.log(`  - General department operator: ${adminMobile}`);
  console.log(`  - Demo project code: DEMO-001`);
  console.log(`  - Notification templates upserted: ${templateCount}`);
  console.log(`  - SYSTEM_TEST notifications created: ${testEmit.created.length}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
