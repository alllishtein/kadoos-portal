import Link from "next/link";

import { cn } from "@/lib/utils/cn";

type Props = {
  active: "personal" | "team";
  teamHref?: string;
};

export function TasksTabs({ active, teamHref = "/tasks?tab=team" }: Props) {
  return (
    <nav
      aria-label="نوع کارها"
      className="flex gap-1 border-b border-ink/15"
    >
      <Link
        href="/tasks"
        className={cn(
          "px-3 py-2 text-sm",
          active === "personal"
            ? "border-b-2 border-blueprint font-medium text-ink"
            : "text-ink-soft hover:text-ink",
        )}
      >
        شخصی
      </Link>
      <Link
        href={teamHref}
        className={cn(
          "px-3 py-2 text-sm",
          active === "team"
            ? "border-b-2 border-blueprint font-medium text-ink"
            : "text-ink-soft hover:text-ink",
        )}
      >
        تیمی
      </Link>
    </nav>
  );
}
