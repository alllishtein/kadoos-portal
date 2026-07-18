import { WebsiteContainer } from "./website-container";

type WebsiteMaintenanceViewProps = {
  message?: string;
};

/**
 * Soft maintenance surface for the marketing site (CMS / env driven).
 */
export function WebsiteMaintenanceView({
  message = "وب‌سایت موقتاً در حال به‌روزرسانی است. لطفاً کمی بعد مراجعه کنید.",
}: WebsiteMaintenanceViewProps) {
  return (
    <div className="flex min-h-[60vh] items-center bg-paper text-ink">
      <WebsiteContainer className="py-16 text-center">
        <p className="website-eyebrow text-line" data-latin-nums="true">
          {"// MAINTENANCE"}
        </p>
        <h1 className="website-h1 mt-3 text-ink">در حال نگهداری</h1>
        <p className="website-body mx-auto mt-4 max-w-xl text-ink-soft">
          {message}
        </p>
      </WebsiteContainer>
    </div>
  );
}
