import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LicenseApplyForm } from "@/components/license/license-apply-form";
import { LicenseHistoryTable } from "@/components/license/license-history-table";
import { LicenseStatusPanel } from "@/components/license/license-status-panel";
import { Alert } from "@/components/ui/alert";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { canApplyLicense } from "@/lib/services/licensing/permissions";
import { getLicenseAdminStatus } from "@/lib/services/licensing/queries";
import { resolveAppLandingRoute } from "@/lib/navigation/resolve-app-landing";
import { getLicenseSnapshot } from "@/lib/services/licensing";

export const metadata: Metadata = { title: "مجوز استقرار" };

export default async function LicenseAdminPage() {
  const user = await requireAuth();
  if (!canApplyLicense(user.role)) {
    const snapshot = await getLicenseSnapshot();
    redirect(
      resolveAppLandingRoute({ id: user.id, role: user.role }, snapshot),
    );
  }

  const actor = { id: user.id, role: user.role };
  const { current, history } = await getLicenseAdminStatus(actor);

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="LICENSING"
        title="مجوز استقرار"
        dwgNo="LIC-01"
        description={
          current.active
            ? `${current.customerLabel ?? "استقرار"} · ${current.modules.length.toLocaleString("fa-IR")} ماژول فعال`
            : "مجوز فعالی ثبت نشده — اولین کلید را اعمال کنید"
        }
      />

      <Alert tone="info" title="راهنما">
        برای دریافت کلید مجوز با فروشنده تماس بگیرید. اعمال کلید جدید، مجوز
        قبلی را جایگزین می‌کند و نیازی به استقرار مجدد نیست.
      </Alert>

      <LicenseStatusPanel snapshot={current} />
      <LicenseApplyForm />
      <LicenseHistoryTable items={history} />
    </div>
  );
}
