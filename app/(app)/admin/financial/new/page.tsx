import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { TransactionForm } from "@/components/financial/transaction-form";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { hasFinanceAccess } from "@/lib/services/financial/permissions";

export const metadata: Metadata = { title: "تراکنش جدید" };

export default async function NewTransactionPage() {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasFinanceAccess(actor))) redirect("/dashboard");

  const [companies, projects] = await Promise.all([
    prisma.company.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true },
    }),
    prisma.project.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="FINANCE"
        title="ثبت تراکنش"
        dwgNo="FIN-02"
        description="پس از ثبت، شماره تراکنش به‌صورت خودکار اختصاص می‌یابد."
      />
      <TransactionForm mode="create" companies={companies} projects={projects} />
    </div>
  );
}
