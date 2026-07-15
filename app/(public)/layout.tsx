import { PublicFooter } from "@/components/layout/public-footer";
import { PublicHeader } from "@/components/layout/public-header";
import { SheetFrame } from "@/components/ui/sheet-frame";

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-paper-dim p-3 sm:p-5">
      <SheetFrame sheetNo="PUB" projectCode="KDS-PORTAL" className="mx-auto max-w-3xl">
        <PublicHeader />
        <main className="flex flex-1 flex-col py-8">{children}</main>
        <PublicFooter />
      </SheetFrame>
    </div>
  );
}
