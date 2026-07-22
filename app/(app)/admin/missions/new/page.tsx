import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { MissionForm } from "@/components/operations/missions/mission-form";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { hasMissionAccess } from "@/lib/services/operations/permissions";

export const metadata: Metadata = { title: "مأموریت جدید" };

export default async function NewMissionPage() {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasMissionAccess(actor))) redirect("/dashboard");

  const companies = await prisma.company.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="OPERATIONS"
        title="ثبت مأموریت"
        dwgNo="OPS-02"
        description="پس از ثبت می‌توانید شرکت‌کنندگان و وضعیت را مدیریت کنید."
      />
      <MissionForm mode="create" companies={companies} />
    </div>
  );
}
