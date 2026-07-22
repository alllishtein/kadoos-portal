import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { CreateTicketForm } from "@/components/tickets/create-ticket-form";
import { Alert } from "@/components/ui/alert";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { canCreateTicket } from "@/lib/services/crm/visibility";

export const metadata: Metadata = {
  title: "تیکت جدید",
};

export default async function NewTicketPage() {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };

  if (!(await canCreateTicket(actor))) {
    redirect("/tickets");
  }

  const departments = await prisma.department.findMany({
    where: { isActive: true },
    orderBy: { slug: "asc" },
    select: { id: true, slug: true, nameFa: true },
  });

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="TICKETS"
        title="ثبت تیکت جدید"
        dwgNo="TKT-02"
        description="پس از ثبت، تیکت به‌صورت خودکار به اپراتور دپارتمان ارجاع می‌شود."
      />

      {departments.length === 0 ? (
        <Alert tone="error" title="دپارتمان تعریف نشده">
          ابتدا دپارتمان‌ها را از طریق seed یا پنل ادمین تعریف کنید.
        </Alert>
      ) : (
        <CreateTicketForm role={user.role} departments={departments} />
      )}
    </div>
  );
}
