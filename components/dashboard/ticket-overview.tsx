import { DashboardCard } from "@/components/dashboard/dashboard-card";
import {
  TICKET_OVERDUE_AFTER_DAYS,
  type DashboardTicketOverview,
} from "@/lib/services/dashboard/tickets";

type Props = {
  overview: DashboardTicketOverview;
};

export function TicketOverview({ overview }: Props) {
  const overdueDetail = `بسته‌نشده و قدیمی‌تر از ${new Intl.NumberFormat("fa-IR").format(TICKET_OVERDUE_AFTER_DAYS)} روز`;

  if (overview.mode === "agent") {
    return (
      <div
        role="group"
        aria-label="شاخص‌های تیکت‌های من"
        className="grid grid-cols-1 border border-ink/20 bg-ink/10 sm:grid-cols-3"
      >
        <DashboardCard
          code="T-01"
          label="تیکت‌های ایجادشده توسط من"
          value={overview.myTickets}
        />
        <DashboardCard
          code="T-02"
          label="تیکت‌های ارجاع‌شده به من"
          value={overview.assignedTickets}
        />
        <DashboardCard
          code="T-03"
          label="تیکت‌های معوق من"
          value={overview.overdueAssignedTickets}
          detail={overdueDetail}
        />
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="شاخص‌های تیکت"
      className="grid grid-cols-1 border border-ink/20 bg-ink/10 sm:grid-cols-2 lg:grid-cols-4"
    >
      <DashboardCard
        code="T-01"
        label="کل تیکت‌ها"
        value={overview.totalTickets}
      />
      <DashboardCard
        code="T-02"
        label="تیکت‌های باز"
        value={overview.openTickets}
      />
      <DashboardCard
        code="T-03"
        label="تیکت‌های معوق"
        value={overview.overdueTickets}
        detail={overdueDetail}
      />
      <DashboardCard
        code="T-04"
        label="ایجادشده در این ماه"
        value={overview.createdThisMonth}
      />
    </div>
  );
}
