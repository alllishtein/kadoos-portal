import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

import { TitleBlock } from "./title-block";

type SheetFrameProps = {
  children: ReactNode;
  className?: string;
  sheetNo?: string;
  projectCode?: string;
  scale?: string;
};

/**
 * Technical drawing sheet frame: hairline border, tick rulers, corner title block.
 */
export function SheetFrame({
  children,
  className,
  sheetNo = "01",
  projectCode = "KDS-PORTAL",
  scale = "NTS",
}: SheetFrameProps) {
  return (
    <div
      className={cn(
        "relative flex min-h-full flex-1 flex-col border border-ink/30 bg-paper",
        className,
      )}
    >
      <div className="sheet-ruler-x pointer-events-none absolute inset-x-3 top-0 h-1.5" />
      <div className="sheet-ruler-x pointer-events-none absolute inset-x-3 bottom-0 h-1.5" />
      <div className="sheet-ruler-y pointer-events-none absolute inset-y-3 start-0 w-1.5" />
      <div className="sheet-ruler-y pointer-events-none absolute inset-y-3 end-0 w-1.5" />

      <div className="pointer-events-none absolute bottom-3 start-3 z-10">
        <TitleBlock sheetNo={sheetNo} projectCode={projectCode} scale={scale} />
      </div>

      <div className="relative z-0 flex min-h-full flex-1 flex-col p-4 pb-20 sm:p-6 sm:pb-24">
        {children}
      </div>
    </div>
  );
}
