import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { SiteVisitForm } from "@/components/operations/site-visits/site-visit-form";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import {
  hasSiteVisitAccess,
  hasMissionAccess,
  listAssignedProjectIds,
} from "@/lib/services/operations/permissions";

export const metadata: Metadata = { title: "بازدید جدید" };

export default async function NewSiteVisitPage() {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasSiteVisitAccess(actor))) redirect("/dashboard");

  let projectWhere: { isActive: true; id?: { in: string[] } } = {
    isActive: true,
  };
  if (!(await hasMissionAccess(actor))) {
    const ids = await listAssignedProjectIds(prisma, user.id);
    projectWhere = { isActive: true, id: { in: ids } };
  }

  const projects = await prisma.project.findMany({
    where: projectWhere,
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="OPERATIONS"
        title="ثبت بازدید کارگاهی"
        dwgNo="OPS-05"
        description="فقط پروژه‌های مجاز برای نقش شما نمایش داده می‌شوند."
      />
      <SiteVisitForm mode="create" projects={projects} />
    </div>
  );
}
