import type { ReactNode } from "react";

type Props = {
  code: string;
  label: string;
  value: ReactNode;
  detail?: ReactNode;
};

export function DashboardCard({ code, label, value, detail }: Props) {
  return (
    <article
      aria-label={label}
      className="flex min-h-28 flex-col border-b border-e border-ink/10 bg-paper p-4 last:border-e-0"
    >
      <p
        className="font-mono text-[10px] tracking-wider text-ink-soft"
        data-latin-nums="true"
        aria-hidden="true"
      >
        {code}
      </p>
      <h3 className="mt-1 text-xs font-normal text-ink-soft">{label}</h3>
      <div
        className="mt-2 break-words text-lg font-semibold text-ink"
        data-latin-nums="true"
      >
        {value}
      </div>
      {detail ? (
        <div className="mt-auto pt-2 text-[11px] text-ink-soft">{detail}</div>
      ) : null}
    </article>
  );
}
