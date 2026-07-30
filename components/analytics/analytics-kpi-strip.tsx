import { DashboardCard } from "@/components/dashboard/dashboard-card";

type Props = {
  pageViews: number;
  uniqueVisitors: number;
  signups: number;
  ticketsCreated: number;
};

const faNumber = new Intl.NumberFormat("fa-IR");

export function AnalyticsKpiStrip({
  pageViews,
  uniqueVisitors,
  signups,
  ticketsCreated,
}: Props) {
  const ratio =
    uniqueVisitors > 0 ? pageViews / uniqueVisitors : null;

  return (
    <div
      role="group"
      aria-label="شاخص‌های کلیدی تحلیل"
      className="grid grid-cols-1 border border-ink/20 bg-ink/10 sm:grid-cols-2 lg:grid-cols-5"
    >
      <DashboardCard
        code="AN-01"
        label="کل بازدید صفحه"
        value={faNumber.format(pageViews)}
        detail="همه رویدادهای page_view — با یا بدون رضایت کوکی"
      />
      <DashboardCard
        code="AN-02"
        label="بازدیدکننده یکتا"
        value={faNumber.format(uniqueVisitors)}
        detail="فقط بازدیدکنندگانی که رضایت کوکی داده‌اند"
      />
      <DashboardCard
        code="AN-03"
        label="بازدید به بازدیدکننده یکتا"
        value={
          ratio != null ? faNumber.format(Number(ratio.toFixed(2))) : "—"
        }
        detail={
          uniqueVisitors === 0
            ? "هنوز visitorHash ثبت نشده است"
            : "نسبت کل بازدید به یکتاهای با رضایت"
        }
      />
      <DashboardCard
        code="AN-04"
        label="ثبت‌نام جدید"
        value={faNumber.format(signups)}
      />
      <DashboardCard
        code="AN-05"
        label="تیکت جدید"
        value={faNumber.format(ticketsCreated)}
      />
    </div>
  );
}
