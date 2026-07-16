import Link from "next/link";

import { SectionHeader } from "@/components/ui/section-header";
import { DISCIPLINE_LABELS_FA } from "@/lib/constants/recruitment";
import type { DisciplineSlug } from "@/lib/validations/recruitment";
import { DISCIPLINE_FROM_SLUG } from "@/lib/validations/recruitment";

const CARDS: Array<{ slug: DisciplineSlug; code: string }> = [
  { slug: "architecture", code: "R-01" },
  { slug: "structure", code: "R-02" },
  { slug: "mechanical", code: "R-03" },
  { slug: "electrical", code: "R-04" },
];

type DisciplineHubProps = {
  isLoggedIn: boolean;
};

export function DisciplineHub({ isLoggedIn }: DisciplineHubProps) {
  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="COOPERATE"
        title="فرم‌های همکاری"
        dwgNo="COP-00"
        description={
          isLoggedIn
            ? "رشته مورد نظر را انتخاب کنید. پیش‌نویس به‌صورت خودکار ذخیره می‌شود."
            : "برای شروع فرم، ابتدا با شماره موبایل وارد شوید."
        }
      />
      <div className="grid grid-cols-1 gap-0 border border-ink/20 sm:grid-cols-2">
        {CARDS.map((card) => {
          const discipline = DISCIPLINE_FROM_SLUG[card.slug];
          const href = isLoggedIn
            ? `/cooperate/${card.slug}`
            : `/login?callbackUrl=${encodeURIComponent(`/cooperate/${card.slug}`)}`;
          return (
            <Link
              key={card.slug}
              href={href}
              className="border-b border-ink/15 p-5 transition-colors hover:bg-paper-dim/60 sm:odd:border-e"
            >
              <p className="font-mono text-[10px] tracking-wider text-ink-soft" data-latin-nums="true">
                {card.code}
              </p>
              <p className="mt-2 text-lg font-semibold text-ink">
                {DISCIPLINE_LABELS_FA[discipline]}
              </p>
              <p className="mt-1 text-sm text-ink-soft">
                {isLoggedIn ? "ادامه فرم" : "ورود و شروع"}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
