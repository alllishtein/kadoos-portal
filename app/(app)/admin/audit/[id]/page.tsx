import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AuditDetailView } from "@/components/audit/audit-detail-view";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { getAuditEventDetail } from "@/lib/services/audit/detail";
import {
  AuditServiceError,
  hasAuditAdminAccess,
} from "@/lib/services/audit/permissions";

export const metadata: Metadata = { title: "جزئیات رویداد حسابرسی" };

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AuditDetailPage({ params }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasAuditAdminAccess(actor))) notFound();

  const { id } = await params;

  let detail;
  try {
    detail = await getAuditEventDetail(actor, id);
  } catch (error) {
    if (error instanceof AuditServiceError) notFound();
    throw error;
  }

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/admin/audit"
        className="text-sm text-ink-soft underline-offset-2 hover:text-ink hover:underline"
      >
        ← بازگشت به حسابرسی
      </Link>
      <SectionHeader
        eyebrow="AUDIT · DETAIL"
        title="جزئیات رویداد"
        dwgNo="AUD-D1"
        description={detail.id}
        className="border-b-0 pb-0"
      />
      <AuditDetailView detail={detail} />
    </div>
  );
}
