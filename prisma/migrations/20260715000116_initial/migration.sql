-- CreateEnum
CREATE TYPE "Role" AS ENUM ('SUPER_ADMIN', 'ACCOUNTANT', 'CRM_SUPPORT_AGENT', 'DEPARTMENT_LEADER', 'FIELD_INSPECTOR', 'EXTERNAL_USER');

-- CreateEnum
CREATE TYPE "AccountKind" AS ENUM ('ENGINEER', 'OWNER_BUILDER');

-- CreateEnum
CREATE TYPE "TicketStatus" AS ENUM ('OPEN', 'PENDING', 'CLOSED');

-- CreateEnum
CREATE TYPE "Discipline" AS ENUM ('ARCHITECTURE', 'STRUCTURE', 'MECHANICAL', 'ELECTRICAL');

-- CreateEnum
CREATE TYPE "OfficeDistance" AS ENUM ('UNDER_30', 'MIN_30_60', 'OVER_60');

-- CreateEnum
CREATE TYPE "CooperationType" AS ENUM ('FULL_TIME', 'PART_TIME', 'PROJECT_BASED', 'ONSITE', 'REMOTE');

-- CreateEnum
CREATE TYPE "LicenseCompetence" AS ENUM ('DESIGN', 'SUPERVISION', 'BOTH');

-- CreateEnum
CREATE TYPE "LicenseGrade" AS ENUM ('SENIOR', 'GRADE_1', 'GRADE_2', 'GRADE_3', 'NONE_ORG_MEMBER');

-- CreateEnum
CREATE TYPE "SpecialtyCode" AS ENUM ('ARCH_PHASE_1', 'ARCH_PHASE_2', 'ARCH_FACADE', 'ARCH_INTERIOR', 'ARCH_3D_RENDER', 'STR_PHASE2_CALC', 'STR_ASBUILT', 'STR_SEISMIC_RETROFIT', 'STR_RETAINING_SHOP', 'MECH_PHASE2', 'MECH_WATER_FIRE', 'MECH_ASBUILT', 'MECH_GAS', 'ELEC_PHASE2', 'ELEC_BMS_CCTV', 'ELEC_ASBUILT', 'ELEC_EARTHING');

-- CreateEnum
CREATE TYPE "SoftwareTool" AS ENUM ('MAX_3DS', 'REVIT', 'SKETCHUP', 'RHINO', 'LUMION', 'VRAY', 'CORONA');

-- CreateEnum
CREATE TYPE "Proficiency" AS ENUM ('WEAK', 'AVERAGE', 'GOOD', 'PROFESSIONAL');

-- CreateEnum
CREATE TYPE "TransactionType" AS ENUM ('INCOME', 'EXPENSE');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('CHECK', 'CASH');

-- CreateEnum
CREATE TYPE "IncomeCategory" AS ENUM ('OWNER_PAYMENT', 'DESIGN_ATELIER', 'SUPERVISION_RENEWAL');

-- CreateEnum
CREATE TYPE "ExpenseCategory" AS ENUM ('STAFF_SALARY', 'LICENSE_SCORE_ENGINEERS', 'SAJAT_RANKING_ENGINEERS');

-- CreateEnum
CREATE TYPE "MissionAgency" AS ENUM ('INSURANCE', 'TAX', 'ENGINEERING_ORG', 'COMPANY_REGISTRY', 'OTHER');

-- CreateEnum
CREATE TYPE "VisitDiscipline" AS ENUM ('STRUCTURE', 'ARCHITECTURE', 'ELECTRICAL', 'MECHANICAL', 'GENERAL');

-- CreateEnum
CREATE TYPE "CompanyKind" AS ENUM ('CONSULTANT', 'CONTRACTOR');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "mobile" TEXT NOT NULL,
    "name" TEXT,
    "email" TEXT,
    "role" "Role" NOT NULL DEFAULT 'EXTERNAL_USER',
    "accountKind" "AccountKind",
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OtpChallenge" (
    "id" TEXT NOT NULL,
    "mobile" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "consumedAt" TIMESTAMP(3),
    "userId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OtpChallenge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Company" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameEn" TEXT,
    "kind" "CompanyKind" NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Company_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Department" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nameFa" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Department_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DepartmentOperator" (
    "departmentId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DepartmentOperator_pkey" PRIMARY KEY ("departmentId","userId")
);

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT,
    "caseNumber" TEXT,
    "zone" TEXT,
    "companyId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectAssignment" (
    "projectId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProjectAssignment_pkey" PRIMARY KEY ("projectId","userId")
);

-- CreateTable
CREATE TABLE "Ticket" (
    "id" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "status" "TicketStatus" NOT NULL DEFAULT 'OPEN',
    "departmentId" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "assignedToId" TEXT,
    "companyId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Ticket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TicketReply" (
    "id" TEXT NOT NULL,
    "ticketId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "attachmentPath" TEXT,
    "attachmentName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TicketReply_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CooperationSubmission" (
    "id" TEXT NOT NULL,
    "discipline" "Discipline" NOT NULL,
    "fullName" TEXT NOT NULL,
    "mobile" TEXT NOT NULL,
    "email" TEXT,
    "cityArea" TEXT,
    "tehranDistrict" TEXT,
    "officeDistance" "OfficeDistance",
    "yearsExperience" INTEGER,
    "licenseCompetence" "LicenseCompetence",
    "licenseGrade" "LicenseGrade",
    "proposedRateToman" INTEGER,
    "portfolioUrl" TEXT,
    "portfolioFilePath" TEXT,
    "notes" TEXT,
    "userId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CooperationSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CooperationSubmissionType" (
    "submissionId" TEXT NOT NULL,
    "type" "CooperationType" NOT NULL,

    CONSTRAINT "CooperationSubmissionType_pkey" PRIMARY KEY ("submissionId","type")
);

-- CreateTable
CREATE TABLE "CooperationSubmissionSpecialty" (
    "submissionId" TEXT NOT NULL,
    "specialty" "SpecialtyCode" NOT NULL,

    CONSTRAINT "CooperationSubmissionSpecialty_pkey" PRIMARY KEY ("submissionId","specialty")
);

-- CreateTable
CREATE TABLE "CooperationSoftwareSkill" (
    "submissionId" TEXT NOT NULL,
    "software" "SoftwareTool" NOT NULL,
    "proficiency" "Proficiency" NOT NULL,

    CONSTRAINT "CooperationSoftwareSkill_pkey" PRIMARY KEY ("submissionId","software")
);

-- CreateTable
CREATE TABLE "Transaction" (
    "id" TEXT NOT NULL,
    "type" "TransactionType" NOT NULL,
    "incomeCategory" "IncomeCategory",
    "expenseCategory" "ExpenseCategory",
    "amount" DECIMAL(18,0) NOT NULL,
    "checkDueDate" TIMESTAMP(3),
    "paymentMethod" "PaymentMethod" NOT NULL,
    "companyId" TEXT,
    "companyLabel" TEXT,
    "description" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Transaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FieldMission" (
    "id" TEXT NOT NULL,
    "agency" "MissionAgency" NOT NULL,
    "companyId" TEXT,
    "companyLabel" TEXT,
    "departedAt" TIMESTAMP(3) NOT NULL,
    "returnedAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FieldMission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteVisitReport" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "discipline" "VisitDiscipline" NOT NULL,
    "notes" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SiteVisitReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteVisitAttachment" (
    "id" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SiteVisitAttachment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_mobile_key" ON "User"("mobile");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE INDEX "OtpChallenge_mobile_createdAt_idx" ON "OtpChallenge"("mobile", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Department_slug_key" ON "Department"("slug");

-- CreateIndex
CREATE INDEX "DepartmentOperator_userId_idx" ON "DepartmentOperator"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Project_code_key" ON "Project"("code");

-- CreateIndex
CREATE INDEX "Project_companyId_idx" ON "Project"("companyId");

-- CreateIndex
CREATE INDEX "ProjectAssignment_userId_idx" ON "ProjectAssignment"("userId");

-- CreateIndex
CREATE INDEX "Ticket_departmentId_status_idx" ON "Ticket"("departmentId", "status");

-- CreateIndex
CREATE INDEX "Ticket_createdById_idx" ON "Ticket"("createdById");

-- CreateIndex
CREATE INDEX "Ticket_assignedToId_idx" ON "Ticket"("assignedToId");

-- CreateIndex
CREATE INDEX "Ticket_companyId_idx" ON "Ticket"("companyId");

-- CreateIndex
CREATE INDEX "TicketReply_ticketId_createdAt_idx" ON "TicketReply"("ticketId", "createdAt");

-- CreateIndex
CREATE INDEX "CooperationSubmission_discipline_createdAt_idx" ON "CooperationSubmission"("discipline", "createdAt");

-- CreateIndex
CREATE INDEX "CooperationSubmission_mobile_idx" ON "CooperationSubmission"("mobile");

-- CreateIndex
CREATE INDEX "CooperationSubmission_tehranDistrict_idx" ON "CooperationSubmission"("tehranDistrict");

-- CreateIndex
CREATE INDEX "CooperationSubmission_userId_idx" ON "CooperationSubmission"("userId");

-- CreateIndex
CREATE INDEX "CooperationSubmissionType_type_idx" ON "CooperationSubmissionType"("type");

-- CreateIndex
CREATE INDEX "CooperationSubmissionSpecialty_specialty_idx" ON "CooperationSubmissionSpecialty"("specialty");

-- CreateIndex
CREATE INDEX "CooperationSoftwareSkill_software_proficiency_idx" ON "CooperationSoftwareSkill"("software", "proficiency");

-- CreateIndex
CREATE INDEX "Transaction_type_createdAt_idx" ON "Transaction"("type", "createdAt");

-- CreateIndex
CREATE INDEX "Transaction_checkDueDate_idx" ON "Transaction"("checkDueDate");

-- CreateIndex
CREATE INDEX "Transaction_companyId_idx" ON "Transaction"("companyId");

-- CreateIndex
CREATE INDEX "Transaction_createdById_idx" ON "Transaction"("createdById");

-- CreateIndex
CREATE INDEX "FieldMission_createdAt_idx" ON "FieldMission"("createdAt");

-- CreateIndex
CREATE INDEX "FieldMission_createdById_idx" ON "FieldMission"("createdById");

-- CreateIndex
CREATE INDEX "SiteVisitReport_projectId_createdAt_idx" ON "SiteVisitReport"("projectId", "createdAt");

-- CreateIndex
CREATE INDEX "SiteVisitReport_createdById_idx" ON "SiteVisitReport"("createdById");

-- CreateIndex
CREATE INDEX "SiteVisitAttachment_reportId_idx" ON "SiteVisitAttachment"("reportId");

-- AddForeignKey
ALTER TABLE "OtpChallenge" ADD CONSTRAINT "OtpChallenge_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DepartmentOperator" ADD CONSTRAINT "DepartmentOperator_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DepartmentOperator" ADD CONSTRAINT "DepartmentOperator_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectAssignment" ADD CONSTRAINT "ProjectAssignment_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectAssignment" ADD CONSTRAINT "ProjectAssignment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TicketReply" ADD CONSTRAINT "TicketReply_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "Ticket"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TicketReply" ADD CONSTRAINT "TicketReply_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CooperationSubmission" ADD CONSTRAINT "CooperationSubmission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CooperationSubmissionType" ADD CONSTRAINT "CooperationSubmissionType_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "CooperationSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CooperationSubmissionSpecialty" ADD CONSTRAINT "CooperationSubmissionSpecialty_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "CooperationSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CooperationSoftwareSkill" ADD CONSTRAINT "CooperationSoftwareSkill_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "CooperationSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FieldMission" ADD CONSTRAINT "FieldMission_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FieldMission" ADD CONSTRAINT "FieldMission_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SiteVisitReport" ADD CONSTRAINT "SiteVisitReport_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SiteVisitReport" ADD CONSTRAINT "SiteVisitReport_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SiteVisitAttachment" ADD CONSTRAINT "SiteVisitAttachment_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "SiteVisitReport"("id") ON DELETE CASCADE ON UPDATE CASCADE;
