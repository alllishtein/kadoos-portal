import type { Metadata } from "next";
import Link from "next/link";

import { FinanceCountersStrip } from "@/components/financial/counters";
import { OperationsCountersStrip } from "@/components/operations/counters/operations-counters";
import { PipelineCounters } from "@/components/recruitment/admin/pipeline-counters";
import { Badge } from "@/components/ui/badge";
import { SectionHeader } from "@/components/ui/section-header";
import { ROLE_LABELS_FA } from "@/lib/constants/roles";
import { auth } from "@/auth";
import { getFinanceCounters } from "@/lib/services/financial/queries";
import { canAccessFinance } from "@/lib/services/financial/permissions";
import { getOperationsCounters } from "@/lib/services/operations/counters";
import {
  canAccessSiteVisits,
  canManageMissions,
} from "@/lib/services/operations/permissions";
import { getRecruitmentCounters } from "@/lib/services/recruitment/review/counters";
import { isReviewAdmin } from "@/lib/services/recruitment/review/permissions";

export const metadata: Metadata = {
  title: "داشبورد",
};

export default async function DashboardPage() {
  const session = await auth();
  const role = session?.user?.role;
  const roleLabel = role ? ROLE_LABELS_FA[role] : "—";

  const showRecruitment =
    session?.user && isReviewAdmin(session.user.role);
  const showFinance = session?.user && canAccessFinance(session.user.role);
  const showOps =
    session?.user &&
    (canManageMissions(session.user.role) ||
      canAccessSiteVisits(session.user.role));
  const showMissionCounters =
    session?.user && canManageMissions(session.user.role);

  const [recruitmentCounters, financeCounters, opsCounters] =
    await Promise.all([
      showRecruitment
        ? getRecruitmentCounters({
            id: session!.user.id,
            role: session!.user.role,
          })
        : Promise.resolve(null),
      showFinance
        ? getFinanceCounters({
            id: session!.user.id,
            role: session!.user.role,
          })
        : Promise.resolve(null),
      showOps
        ? getOperationsCounters({
            id: session!.user.id,
            role: session!.user.role,
          })
        : Promise.resolve(null),
    ]);

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="DASHBOARD"
        title="داشبورد"
        dwgNo="DSH-01"
        description="نمای کلی فضای کاری شما."
      />

      <div className="grid grid-cols-1 border border-ink/20 md:grid-cols-2">
        <div className="border-b border-ink/20 p-4 md:border-b-0 md:border-e">
          <p className="font-mono text-[10px] tracking-wider text-ink-soft" data-latin-nums="true">
            A-01
          </p>
          <p className="mt-1 text-sm text-ink-soft">نقش فعلی</p>
          <p className="mt-2 text-base font-semibold text-ink">{roleLabel}</p>
        </div>
        <div className="p-4">
          <p className="font-mono text-[10px] tracking-wider text-ink-soft" data-latin-nums="true">
            A-02
          </p>
          <p className="mt-1 text-sm text-ink-soft">وضعیت ماژول‌ها</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge code="B-01">تیکت‌ها — فعال</Badge>
            <Badge code="C-01">همکاری — فعال</Badge>
            <Badge code="D-01">مالی — فعال</Badge>
            <Badge code="E-01">عملیات روزانه — فعال</Badge>
          </div>
        </div>
      </div>

      {opsCounters ? (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-ink">عملیات روزانه</h2>
            <div className="flex gap-3 text-xs">
              {showMissionCounters ? (
                <Link href="/admin/missions" className="underline">
                  مأموریت‌ها
                </Link>
              ) : null}
              <Link href="/admin/site-visits" className="underline">
                بازدیدها
              </Link>
            </div>
          </div>
          <OperationsCountersStrip
            counters={opsCounters}
            showMissions={Boolean(showMissionCounters)}
          />
        </section>
      ) : null}

      {financeCounters ? (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-ink">خلاصه مالی</h2>
            <Link href="/admin/financial" className="text-xs underline">
              دفتر مالی
            </Link>
          </div>
          <FinanceCountersStrip counters={financeCounters} />
        </section>
      ) : null}

      {recruitmentCounters ? (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-ink">پایپ‌لاین جذب</h2>
            <Link href="/admin/recruitment" className="text-xs underline">
              مشاهده همه
            </Link>
          </div>
          <PipelineCounters counters={recruitmentCounters} />
        </section>
      ) : null}
    </div>
  );
}
