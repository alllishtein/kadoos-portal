import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { ProjectAssignmentPanel } from "@/components/organizations/project-assignment-panel";
import { ProjectForm } from "@/components/organizations/project-form";
import { ProjectHeader } from "@/components/organizations/project-header";
import { ProjectMediaPanel } from "@/components/organizations/project-media-panel";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import {
  listAssignableEmployees,
  listAssignmentsByProject,
} from "@/lib/services/crm-admin/assignments/queries";
import { listCompanies } from "@/lib/services/crm-admin/companies/queries";
import { hasCrmAdminAccess } from "@/lib/services/crm-admin/permissions";
import { getProject } from "@/lib/services/crm-admin/projects/queries";

export const metadata: Metadata = { title: "جزئیات پروژه" };

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProjectDetailPage({ params }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasCrmAdminAccess(actor))) redirect("/dashboard");

  const { id } = await params;
  const [project, companies, assignmentResult, employees] = await Promise.all([
    getProject(actor, id),
    listCompanies(actor, { page: 1, pageSize: 100 }),
    listAssignmentsByProject(actor, id),
    listAssignableEmployees(actor, id),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="ORGANIZATIONS"
          title={project.name}
          dwgNo="ORG-02-D"
          className="border-b-0 pb-0"
        />
        <Link
          href="/admin/organizations/projects"
          className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
        >
          بازگشت
        </Link>
      </div>

      <ProjectHeader project={project} />

      <ProjectMediaPanel
        projectId={project.id}
        canEdit={project.isActive && (await hasCrmAdminAccess(actor))}
        files={project.attachments.map((f) => ({
          id: f.id,
          fileName: f.fileName,
          mimeType: f.mimeType,
        }))}
      />

      <ProjectAssignmentPanel
        projectId={project.id}
        projectIsActive={project.isActive}
        canManage={await hasCrmAdminAccess(actor)}
        assignments={assignmentResult.items}
        employees={employees}
      />

      <section className="border border-ink/20 p-4">
        <h2 className="mb-4 text-sm font-semibold">ویرایش پروژه</h2>
        <ProjectForm
          mode="edit"
          companies={companies.items.map((c) => ({
            id: c.id,
            name: c.name,
            isActive: c.isActive,
          }))}
          initial={{
            id: project.id,
            name: project.name,
            code: project.code,
            caseNumber: project.caseNumber,
            zone: project.zone,
            referrerName: project.referrerName,
            approvedAreaM2:
              project.approvedAreaM2 != null
                ? Number(project.approvedAreaM2)
                : null,
            executedAreaM2:
              project.executedAreaM2 != null
                ? Number(project.executedAreaM2)
                : null,
            referredAt: project.referredAt,
            ownerApplicantName: project.ownerApplicantName,
            companyId: project.companyId,
          }}
        />
      </section>
    </div>
  );
}
