import type { Metadata } from "next";

import { Badge } from "@/components/ui/badge";
import { SectionHeader } from "@/components/ui/section-header";
import { ROLE_LABELS_FA } from "@/lib/constants/roles";
import { auth } from "@/auth";

export const metadata: Metadata = {
  title: "داشبورد",
};

export default async function DashboardPage() {
  const session = await auth();
  const role = session?.user?.role;
  const roleLabel = role ? ROLE_LABELS_FA[role] : "—";

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="DASHBOARD"
        title="داشبورد"
        dwgNo="DSH-01"
        description="نمای کلی فضای کاری شما. ویجت‌های نقش‌محور در مراحل بعدی اضافه می‌شوند."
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
            <Badge code="B-01">تیکت‌ها — به‌زودی</Badge>
            <Badge code="C-01">همکاری — به‌زودی</Badge>
            <Badge code="D-01">مالی — به‌زودی</Badge>
          </div>
        </div>
      </div>
    </div>
  );
}
