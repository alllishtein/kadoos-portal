import { SheetFrame } from "@/components/ui/sheet-frame";
import { CompanyLogo } from "@/components/brand/company-logo";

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
        <div className="mb-6 flex justify-center border-b border-ink/10 pb-4">
          <CompanyLogo href="/" imageClassName="h-14 sm:h-16" />
        </div>
        {children}
      </SheetFrame>
    </div>
  );
}
