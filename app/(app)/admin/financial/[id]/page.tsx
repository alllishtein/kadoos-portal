import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { TransactionForm } from "@/components/financial/transaction-form";
import { TransactionPanels } from "@/components/financial/transaction-panels";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import {
  EXPENSE_CATEGORY_LABELS_FA,
  INCOME_CATEGORY_LABELS_FA,
  PAYMENT_METHOD_LABELS_FA,
  TRANSACTION_SOURCE_LABELS_FA,
  TRANSACTION_TYPE_LABELS_FA,
} from "@/lib/constants/finance";
import { prisma } from "@/lib/db/prisma";
import { FinancialServiceError } from "@/lib/services/financial/errors";
import { hasFinanceAccess } from "@/lib/services/financial/permissions";
import { getTransaction } from "@/lib/services/financial/transactions";

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  return { title: `تراکنش ${id.slice(0, 8)}` };
}

export default async function TransactionDetailPage({ params }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasFinanceAccess(actor))) redirect("/dashboard");

  const { id } = await params;
  let tx;
  try {
    tx = await getTransaction({ id: user.id, role: user.role }, id);
  } catch (error) {
    if (error instanceof FinancialServiceError && error.code === "NOT_FOUND") {
      notFound();
    }
    throw error;
  }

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

  const category =
    tx.type === "INCOME" && tx.incomeCategory
      ? INCOME_CATEGORY_LABELS_FA[tx.incomeCategory]
      : tx.expenseCategory
        ? EXPENSE_CATEGORY_LABELS_FA[tx.expenseCategory]
        : "—";

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/admin/financial"
          className="text-sm text-ink-soft underline-offset-2 hover:underline"
        >
          ← فهرست مالی
        </Link>
        <SectionHeader
          eyebrow="TRANSACTION"
          title={tx.transactionNumber}
          dwgNo="FIN-03"
          description={`${TRANSACTION_TYPE_LABELS_FA[tx.type]} · ${category} · ${PAYMENT_METHOD_LABELS_FA[tx.paymentMethod]}`}
          className="mt-2"
        />
      </div>

      <p className="font-mono text-2xl" data-latin-nums="true">
        {new Intl.NumberFormat("fa-IR").format(Number(tx.amount))}{" "}
        <span className="text-sm text-ink-soft">تومان</span>
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-ink-soft">منبع:</span>
        <Badge
          className={
            tx.source === "PAYROLL"
              ? "border-blueprint/40 bg-blueprint/10"
              : undefined
          }
        >
          {TRANSACTION_SOURCE_LABELS_FA[tx.source]}
        </Badge>
        {tx.payrollRunId ? (
          <Link
            href={`/admin/payroll/runs/${tx.payrollRunId}`}
            className="text-sm text-blueprint underline-offset-2 hover:underline"
          >
            مشاهده اجرای حقوق
          </Link>
        ) : null}
      </div>

      {tx.source === "PAYROLL" ? (
        <Alert tone="info" title="سند حقوق — فقط خواندنی">
          ویرایش و ابطال این سند فقط از مسیر اجرای حقوق انجام می‌شود.
        </Alert>
      ) : null}

      {!tx.voidedAt && tx.source !== "PAYROLL" ? (
        <TransactionForm
          mode="edit"
          transactionId={tx.id}
          companies={companies}
          projects={projects}
          initial={{
            type: tx.type,
            incomeCategory: tx.incomeCategory,
            expenseCategory: tx.expenseCategory,
            amount: Number(tx.amount),
            paymentMethod: tx.paymentMethod,
            checkDueDate: tx.checkDueDate?.toISOString() ?? null,
            companyId: tx.companyId,
            companyLabel: tx.companyLabel,
            projectId: tx.projectId,
            description: tx.description,
          }}
        />
      ) : null}

      <TransactionPanels
        transactionId={tx.id}
        voided={Boolean(tx.voidedAt)}
        readOnly={tx.source === "PAYROLL"}
        notes={tx.notes}
        files={tx.files}
        events={tx.events}
      />
    </div>
  );
}
