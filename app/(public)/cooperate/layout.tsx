import { SheetFrame } from "@/components/ui/sheet-frame";

/**
 * Cooperate flow keeps its sheet framing.
 * Header/footer come from the parent (public) WebsiteShell.
 * Wizard pages and recruitment services are untouched.
 */
export default function CooperateLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="bg-paper-dim px-2 py-4 sm:px-4 sm:py-6">
      <SheetFrame sheetNo="PUB" projectCode="KDS-COOP" className="mx-auto max-w-5xl">
        {children}
      </SheetFrame>
    </div>
  );
}
