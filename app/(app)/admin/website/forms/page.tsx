import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { WebsiteFormsManager } from "@/components/website-admin/website-forms-manager";
import { WebsiteFormBuilder } from "@/components/website-admin/website-form-builder";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listWebsiteFormSubmissions } from "@/lib/services/website/forms/mutations";
import { canAccessWebsiteCmsAsync as canAccessWebsiteCms } from "@/lib/services/website/permissions";
import { listWebsiteForms } from "@/lib/services/website/settings/mutations";

export const metadata: Metadata = { title: "فرم‌ها — CMS" };

type PageProps = {
  searchParams: Promise<{
    status?: string;
    formId?: string;
    page?: string;
  }>;
};

export default async function WebsiteFormsAdminPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  if (!(await canAccessWebsiteCms({ id: user.id, role: user.role, appRoleId: user.appRoleId }))) redirect("/dashboard");

  const params = await searchParams;
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const status = params.status as "NEW" | "READ" | "ARCHIVED" | undefined;

  const [forms, submissions] = await Promise.all([
    listWebsiteForms(actor),
    listWebsiteFormSubmissions(actor, {
      formId: params.formId,
      status,
      page,
      pageSize: 20,
    }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="FORMS"
        title="فرم‌ها و ارسال‌ها"
        dwgNo="W-08"
        description="سازنده فرم پویا، مشاهده ارسال‌ها، فیلتر و CSV. Cooperate همچنان Recruitment است."
      />
      <WebsiteFormBuilder />
      <WebsiteFormsManager
        forms={forms.map((form) => ({
          id: form.id,
          title: form.title,
          slug: form.slug,
          kind: form.kind,
          isActive: form.isActive,
        }))}
        total={submissions.total}
        page={submissions.page}
        pageSize={submissions.pageSize}
        statusFilter={params.status}
        formIdFilter={params.formId}
        submissions={submissions.items.map((item) => ({
          id: item.id,
          formId: item.formId,
          formTitle: item.form.title,
          formSlug: item.form.slug,
          status: item.status,
          createdAt: item.createdAt.toISOString(),
          payload:
            item.payload &&
            typeof item.payload === "object" &&
            !Array.isArray(item.payload)
              ? (item.payload as Record<string, unknown>)
              : {},
        }))}
      />
    </div>
  );
}
