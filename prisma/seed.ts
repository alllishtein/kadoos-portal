import "dotenv/config";

import { CompanyKind, PrismaClient, Role } from "@prisma/client";

import { SEED_DEPARTMENTS } from "../lib/constants/departments";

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
    await prisma.department.upsert({
      where: { slug: dept.slug },
      update: { nameFa: dept.nameFa },
      create: { slug: dept.slug, nameFa: dept.nameFa },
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

  const opsManagerMobile =
    process.env.SEED_OPERATIONS_MANAGER_MOBILE ?? "09120000001";
  const opsManagerName =
    process.env.SEED_OPERATIONS_MANAGER_NAME ?? "مدیر عملیات دمو";

  const opsManager = await prisma.user.upsert({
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

  const inspectorMobile =
    process.env.SEED_FIELD_INSPECTOR_MOBILE ?? "09120000002";
  const inspectorName =
    process.env.SEED_FIELD_INSPECTOR_NAME ?? "ناظر کارگاهی دمو";

  const inspector = await prisma.user.upsert({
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

  if (demoProject) {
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

  console.log("Seed complete:");
  console.log(`  - Departments: ${SEED_DEPARTMENTS.length}`);
  console.log(`  - Companies: ${SEED_COMPANIES.length}`);
  console.log(`  - Super admin mobile: ${adminMobile}`);
  console.log(`  - Operations manager mobile: ${opsManagerMobile}`);
  console.log(`  - Field inspector mobile: ${inspectorMobile}`);
  console.log(`  - General department operator: ${adminMobile}`);
  console.log(`  - Demo project code: DEMO-001`);
  console.log(`  - Ops manager id: ${opsManager.id}`);
  console.log(`  - Inspector assigned to DEMO-001: ${Boolean(demoProject)}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
