import { cn } from "@/lib/utils/cn";

type SectionHeaderProps = {
  eyebrow: string;
  title: string;
  dwgNo?: string;
  description?: string;
  className?: string;
};

export function SectionHeader({
  eyebrow,
  title,
  dwgNo,
  description,
  className,
}: SectionHeaderProps) {
  return (
    <header className={cn("flex flex-col gap-1 border-b border-ink/15 pb-3", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono text-xs tracking-widest text-line" data-latin-nums="true">
          {"// "}
          {eyebrow}
        </p>
        {dwgNo ? (
          <p className="font-mono text-[10px] tracking-wider text-ink-soft" data-latin-nums="true">
            DWG NO. {dwgNo}
          </p>
        ) : null}
      </div>
      <h1 className="text-xl font-bold text-ink sm:text-2xl">{title}</h1>
      {description ? <p className="text-sm text-ink-soft">{description}</p> : null}
    </header>
  );
}
