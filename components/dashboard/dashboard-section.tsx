import Link from "next/link";
import { useId, type ReactNode } from "react";

type Props = {
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  children: ReactNode;
};

export function DashboardSection({
  title,
  description,
  href,
  linkLabel,
  children,
}: Props) {
  const headingId = useId();
  const descriptionId = useId();

  return (
    <section
      aria-labelledby={headingId}
      aria-describedby={description ? descriptionId : undefined}
      className="flex flex-col gap-4 py-1"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id={headingId} className="text-base font-semibold text-ink">
            {title}
          </h2>
          {description ? (
            <p id={descriptionId} className="mt-1 text-sm text-ink-soft">
              {description}
            </p>
          ) : null}
        </div>
        {href && linkLabel ? (
          <Link
            href={href}
            aria-label={`${linkLabel} — ${title}`}
            className="rounded-sm text-xs underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blueprint"
          >
            {linkLabel}
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}
