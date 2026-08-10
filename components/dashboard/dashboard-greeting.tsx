import { Badge } from "@/components/ui/badge";
import { ROLE_LABELS_FA } from "@/lib/constants/roles";
import type { Role } from "@prisma/client";

type Props = {
  name: string | null;
  role: Role;
  widgetTitles: string[];
};

function formatDashboardDate(date: Date) {
  return new Intl.DateTimeFormat("fa-IR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

/**
 * Personal welcome strip — replaces the dry access-summary definition list.
 */
export function DashboardGreeting({ name, role, widgetTitles }: Props) {
  const greetingName = name?.trim() || null;
  const today = formatDashboardDate(new Date());

  return (
    <section
      aria-labelledby="dashboard-greeting-heading"
      className="relative overflow-hidden border border-ink/15 border-s-[3px] border-s-line bg-gradient-to-l from-paper via-paper to-blueprint/[0.06] p-5 sm:p-6"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(color-mix(in srgb, var(--ink) 35%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--ink) 35%, transparent) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p
            className="font-mono text-[10px] tracking-widest text-line"
            data-latin-nums="true"
          >
            {"// HELLO"}
          </p>
          <h2
            id="dashboard-greeting-heading"
            className="mt-1 text-xl font-bold tracking-tight text-ink sm:text-2xl"
          >
            {greetingName ? `سلام، ${greetingName}` : "سلام"}
          </h2>
          <p className="mt-1.5 text-sm text-ink-soft" data-latin-nums="true">
            {today}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            خلاصهٔ فضای کاری شما — فقط بخش‌هایی که به نقش‌تان مربوط است.
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:items-end">
          <Badge code="ROLE">{ROLE_LABELS_FA[role]}</Badge>
          {widgetTitles.length > 0 ? (
            <ul
              aria-label="بخش‌های قابل مشاهده"
              className="flex max-w-md flex-wrap gap-1.5 sm:justify-end"
            >
              {widgetTitles.map((title) => (
                <li key={title}>
                  <span className="inline-flex border border-ink/15 bg-paper/80 px-2 py-0.5 text-[11px] text-ink-soft">
                    {title}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <span className="text-xs text-ink-soft">
              بخش مدیریتی فعالی نیست.
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
