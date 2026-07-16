import { SheetFrame } from "@/components/ui/sheet-frame";
import { PublicFooter } from "@/components/layout/public-footer";
import { PublicHeader } from "@/components/layout/public-header";

export default function CooperateLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-paper-dim">
      <PublicHeader />
      <div className="px-2 py-4 sm:px-4">
        <SheetFrame sheetNo="PUB" projectCode="KDS-COOP" className="mx-auto max-w-5xl">
          {children}
        </SheetFrame>
      </div>
      <PublicFooter />
    </div>
  );
}
