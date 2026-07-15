import { cn } from "@/lib/utils/cn";

type TitleBlockProps = {
  sheetNo?: string;
  projectCode?: string;
  scale?: string;
  className?: string;
};

export function TitleBlock({
  sheetNo = "01",
  projectCode = "KDS-PORTAL",
  scale = "NTS",
  className,
}: TitleBlockProps) {
  return (
    <div
      className={cn(
        "border border-ink/40 bg-paper px-2.5 py-1.5 font-mono text-[10px] leading-relaxed tracking-wider text-ink-soft uppercase",
        className,
      )}
      data-latin-nums="true"
    >
      <div>SHEET NO. {sheetNo}</div>
      <div>SCALE: {scale}</div>
      <div>{projectCode}</div>
    </div>
  );
}
